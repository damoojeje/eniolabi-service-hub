/**
 * Two-Factor Authentication (2FA) Utilities
 * Provides TOTP generation, verification, backup codes, and encryption
 */

import { authenticator } from 'otplib'
import QRCode from 'qrcode'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'

// Configure authenticator
authenticator.options = {
  window: 1, // Accept tokens from ±30 seconds
  step: 30, // 30-second time step
}

/**
 * Encryption configuration
 * Uses AES-256-CBC with key derived from NEXTAUTH_SECRET
 */
const ENCRYPTION_ALGORITHM = 'aes-256-cbc'
const IV_LENGTH = 16

/**
 * Get encryption key from environment
 */
function getEncryptionKey(): Buffer {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) {
    throw new Error('NEXTAUTH_SECRET must be set for 2FA encryption')
  }

  // Derive 32-byte key from secret using SHA-256
  return crypto.createHash('sha256').update(secret).digest()
}

/**
 * Encrypt sensitive data (like TOTP secrets)
 */
export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH)
  const key = getEncryptionKey()

  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv)
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')

  // Return IV + encrypted data
  return iv.toString('hex') + ':' + encrypted
}

/**
 * Decrypt sensitive data
 */
export function decrypt(encryptedText: string): string {
  const parts = encryptedText.split(':')
  if (parts.length !== 2) {
    throw new Error('Invalid encrypted text format')
  }

  const iv = Buffer.from(parts[0], 'hex')
  const encrypted = parts[1]
  const key = getEncryptionKey()

  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv)
  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')

  return decrypted
}

/**
 * Generate a new TOTP secret for a user
 */
export function generateSecret(): string {
  return authenticator.generateSecret()
}

/**
 * Generate QR code data URL for authenticator app setup
 */
export async function generateQRCode(
  username: string,
  email: string,
  secret: string
): Promise<string> {
  const serviceName = 'Eniolabi Service Hub'
  const otpauth = authenticator.keyuri(
    email,
    serviceName,
    secret
  )

  // Generate QR code as data URL
  const qrCodeDataURL = await QRCode.toDataURL(otpauth)
  return qrCodeDataURL
}

/**
 * Verify a TOTP token against a secret
 */
export function verifyToken(token: string, secret: string): boolean {
  try {
    return authenticator.verify({ token, secret })
  } catch (error) {
    console.error('2FA token verification error:', error)
    return false
  }
}

/**
 * Generate backup codes for 2FA recovery
 * Returns array of plaintext codes (must be hashed before storing)
 */
export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = []

  for (let i = 0; i < count; i++) {
    // Generate 8-character alphanumeric code
    const code = crypto.randomBytes(4).toString('hex').toUpperCase()
    codes.push(code)
  }

  return codes
}

/**
 * Hash backup codes for secure storage
 */
export async function hashBackupCodes(codes: string[]): Promise<string[]> {
  const hashed = await Promise.all(
    codes.map(code => bcrypt.hash(code, 12))
  )
  return hashed
}

/**
 * Verify a backup code against hashed codes
 * Returns the index of the matching code, or -1 if no match
 */
export async function verifyBackupCode(
  code: string,
  hashedCodes: string[]
): Promise<number> {
  for (let i = 0; i < hashedCodes.length; i++) {
    const isValid = await bcrypt.compare(code, hashedCodes[i])
    if (isValid) {
      return i
    }
  }
  return -1
}

/**
 * Remove a used backup code from the array
 */
export function removeBackupCode(codes: string[], index: number): string[] {
  return codes.filter((_, i) => i !== index)
}

/**
 * Validate TOTP token format
 */
export function isValidTokenFormat(token: string): boolean {
  return /^\d{6}$/.test(token)
}

/**
 * Validate backup code format
 */
export function isValidBackupCodeFormat(code: string): boolean {
  return /^[A-F0-9]{8}$/i.test(code)
}

/**
 * Get current TOTP token (for testing purposes)
 */
export function getCurrentToken(secret: string): string {
  return authenticator.generate(secret)
}

/**
 * 2FA setup response type
 */
export interface TwoFactorSetup {
  secret: string
  qrCode: string
  backupCodes: string[]
}

/**
 * Complete 2FA setup data type
 */
export interface TwoFactorData {
  encryptedSecret: string
  hashedBackupCodes: string[]
}

/**
 * Prepare complete 2FA setup
 */
export async function prepareTwoFactorSetup(
  username: string,
  email: string
): Promise<TwoFactorSetup> {
  const secret = generateSecret()
  const qrCode = await generateQRCode(username, email, secret)
  const backupCodes = generateBackupCodes(10)

  return {
    secret, // Temporary - will be encrypted after verification
    qrCode,
    backupCodes, // Plaintext - show to user, will be hashed for storage
  }
}

/**
 * Finalize 2FA setup after verification
 */
export async function finalizeTwoFactorSetup(
  secret: string,
  backupCodes: string[]
): Promise<TwoFactorData> {
  const encryptedSecret = encrypt(secret)
  const hashedBackupCodes = await hashBackupCodes(backupCodes)

  return {
    encryptedSecret,
    hashedBackupCodes,
  }
}

/**
 * Verify 2FA login attempt
 */
export async function verifyTwoFactorLogin(
  token: string,
  encryptedSecret: string | null,
  hashedBackupCodes: string[]
): Promise<{ valid: boolean; usedBackupCode: boolean; backupCodeIndex?: number }> {
  if (!encryptedSecret) {
    return { valid: false, usedBackupCode: false }
  }

  // Try TOTP token first
  if (isValidTokenFormat(token)) {
    const secret = decrypt(encryptedSecret)
    const valid = verifyToken(token, secret)
    if (valid) {
      return { valid: true, usedBackupCode: false }
    }
  }

  // Try backup code
  if (isValidBackupCodeFormat(token)) {
    const backupCodeIndex = await verifyBackupCode(token, hashedBackupCodes)
    if (backupCodeIndex !== -1) {
      return { valid: true, usedBackupCode: true, backupCodeIndex }
    }
  }

  return { valid: false, usedBackupCode: false }
}
