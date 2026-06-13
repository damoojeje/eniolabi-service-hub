import { NextAuthOptions, User } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import { Role } from "@prisma/client"
import { JWT } from "next-auth/jwt"
import { notifyLogin } from "./notificationHelper"

const prisma = new PrismaClient()

// Helper to extract request metadata
function getRequestMetadata(req?: any): { ipAddress: string; userAgent: string } {
  let ipAddress = 'unknown'
  let userAgent = 'unknown'

  if (req?.headers) {
    // Try to get IP address from various headers
    ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0].trim() ||
      req.headers['x-real-ip'] ||
      req.headers['cf-connecting-ip'] || // Cloudflare
      req.connection?.remoteAddress ||
      req.socket?.remoteAddress ||
      'unknown'

    // Get user agent
    userAgent = req.headers['user-agent'] || 'unknown'
  }

  return { ipAddress, userAgent }
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      username: string
      email: string
      name?: string
      image?: string
      role: Role
    }
  }

  interface User {
    id: string
    username: string
    email: string
    name?: string
    image?: string
    role: Role
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    username: string
    role: Role
    twoFactorVerified?: boolean
    twoFactorEnabled?: boolean
    sessionToken?: string
  }
}

// Validate required environment variables
if (!process.env.NEXTAUTH_SECRET) {
  throw new Error('NEXTAUTH_SECRET must be set')
}

if (!process.env.NEXTAUTH_URL) {
  throw new Error('NEXTAUTH_URL must be set')
}

export const authOptions: NextAuthOptions = {
  // We're using JWT strategy, so we don't need the Prisma adapter
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        if (!credentials?.username || !credentials?.password) {
          return null
        }

        // Extract request metadata for audit logging
        const { ipAddress, userAgent } = getRequestMetadata(req)

        try {
          const user = await prisma.user.findUnique({
            where: {
              username: credentials.username
            },
            select: {
              id: true,
              username: true,
              email: true,
              name: true,
              image: true,
              role: true,
              isActive: true,
              passwordHash: true,
              twoFactorEnabled: true,
            }
          })

          if (!user || !user.passwordHash) {
            // Log failed login attempt
            if (user) {
              await prisma.auditLog.create({
                data: {
                  userId: user.id,
                  action: 'LOGIN_FAILED',
                  details: 'Invalid password',
                  ipAddress,
                  userAgent,
                  success: false,
                }
              }).catch(console.error)
            }
            return null
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.passwordHash
          )

          if (!isPasswordValid) {
            // Log failed login attempt
            await prisma.auditLog.create({
              data: {
                userId: user.id,
                action: 'LOGIN_FAILED',
                details: 'Invalid password',
                ipAddress,
                userAgent,
                success: false,
              }
            }).catch(console.error)
            return null
          }

          if (!user.isActive) {
            // Log failed login attempt for disabled account
            await prisma.auditLog.create({
              data: {
                userId: user.id,
                action: 'LOGIN_FAILED',
                details: 'Account is disabled',
                ipAddress,
                userAgent,
                success: false,
              }
            }).catch(console.error)
            throw new Error("Account is disabled")
          }

          // Update last login
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() }
          })

          // Log successful login
          await prisma.auditLog.create({
            data: {
              userId: user.id,
              action: 'LOGIN',
              details: 'Successful login',
              ipAddress,
              userAgent,
              success: true,
            }
          }).catch(console.error)

          // Send login notification
          await notifyLogin({
            userId: user.id,
            ipAddress,
            userAgent,
            success: true
          }).catch(console.error)

          // Return user with 2FA status
          // If 2FA is enabled, we'll handle verification in signIn callback
          return {
            id: user.id,
            username: user.username,
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
            twoFactorEnabled: user.twoFactorEnabled,
          } as User & { twoFactorEnabled: boolean }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60, // 1 hour
  },
  jwt: {
    maxAge: 24 * 60 * 60, // 24 hours
    secret: process.env.NEXTAUTH_SECRET,
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60, // 24 hours
      }
    },
    callbackUrl: {
      name: `next-auth.callback-url`,
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      }
    },
    csrfToken: {
      name: `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      }
    }
  },
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      // Always allow sign-in, 2FA verification will be handled by the frontend
      // Note: Session creation with metadata will happen in the jwt callback
      return true
    },
    async jwt({ token, user, account, trigger, session }) {
      if (user) {
        // When user first signs in
        token.id = user.id
        token.username = user.username
        token.role = user.role
        token.image = user.image
        token.name = user.name
        token.email = user.email
        token.twoFactorVerified = false // Will be set to true after 2FA verification
        token.twoFactorEnabled = (user as any).twoFactorEnabled || false

        // Generate a unique session token for tracking
        const sessionToken = `${user.id}-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`
        token.sessionToken = sessionToken

        // Create session record in database with metadata
        try {
          // Note: We can't access req here directly, so we'll update session metadata
          // via a separate endpoint or use middleware. For now, create basic session.
          const expiresAt = new Date()
          expiresAt.setHours(expiresAt.getHours() + 24) // 24 hour expiration

          await prisma.session.create({
            data: {
              sessionToken,
              userId: user.id,
              expires: expiresAt,
              ipAddress: 'pending', // Will be updated on first API call
              userAgent: 'pending',
              lastActivity: new Date(),
            }
          }).catch(console.error)
        } catch (error) {
          console.error('Failed to create session record:', error)
        }

        // Only log in development mode
        if (process.env.NODE_ENV === 'development') {
          console.log('🔐 JWT Callback - User signed in:', user.username)
        }
      }

      // Handle session updates by fetching fresh data from database
      if (trigger === "update" && token.id) {
        try {
          const freshUser = await prisma.user.findUnique({
            where: { id: token.id }
          })

          if (freshUser) {
            token.image = freshUser.image
            token.name = freshUser.name
            token.email = freshUser.email
            // Keep other fields as they don't change often
            if (process.env.NODE_ENV === 'development') {
              console.log('🔄 JWT Update - Refreshed user data for:', token.username)
            }
          }

          // Update session lastActivity
          if (token.sessionToken) {
            await prisma.session.updateMany({
              where: {
                sessionToken: token.sessionToken,
                userId: token.id,
              },
              data: {
                lastActivity: new Date(),
              }
            }).catch(console.error)
          }
        } catch (error) {
          console.error('Failed to refresh user data on session update:', error)
        }
      }

      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id
        session.user.username = token.username
        session.user.role = token.role
        session.user.image = token.image
        session.user.name = token.name
        session.user.email = token.email
        // Add 2FA status to session
        ;(session.user as any).twoFactorEnabled = token.twoFactorEnabled || false
        // Add sessionToken to session for tracking
        ;(session as any).sessionToken = token.sessionToken
        // Only log in development mode and reduce frequency
        if (process.env.NODE_ENV === 'development') {
          console.log('🔐 Session Callback - Session created for:', token.username)
        }
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url
      return baseUrl
    }
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
  useSecureCookies: process.env.NODE_ENV === 'production',
}

// RBAC Helper Functions
export function hasRole(userRole: Role, requiredRole: Role): boolean {
  const roleHierarchy = {
    GUEST: 0,
    POWER_USER: 1,
    ADMIN: 2
  }
  
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole]
}

export function requireRole(userRole: Role, requiredRole: Role): void {
  if (!hasRole(userRole, requiredRole)) {
    throw new Error(`Access denied. Required role: ${requiredRole}`)
  }
}

// Password hashing helper for account creation
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}