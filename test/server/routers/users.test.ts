import { describe, it, expect, vi, beforeEach } from 'vitest'
import { usersRouter } from '@/server/routers/users'
import type { Context } from '@/server/trpc'
import bcrypt from 'bcryptjs'

/**
 * Mock Prisma database client
 */
const createMockDb = () => ({
  user: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
    count: vi.fn(),
  },
})

/**
 * Create mock tRPC context
 */
const createMockContext = (options?: {
  userId?: string
  userRole?: 'ADMIN' | 'POWER_USER' | 'GUEST'
  username?: string
}): Context => {
  const userId = options?.userId || 'test-user-id'
  const userRole = options?.userRole || 'ADMIN'
  const username = options?.username || 'testuser'

  return {
    session: {
      user: {
        id: userId,
        username: username,
        email: 'test@example.com',
        role: userRole,
      },
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    },
    db: createMockDb() as any,
  }
}

/**
 * Create test caller for tRPC router
 */
const createCaller = (ctx: Context) => {
  return usersRouter.createCaller(ctx)
}

describe('usersRouter', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('me - Get current user profile', () => {
    it('should return current user from session', async () => {
      const ctx = createMockContext({ userId: 'user-123', userRole: 'GUEST' })
      const caller = createCaller(ctx)

      const result = await caller.me()

      expect(result).toEqual({
        id: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
        role: 'GUEST',
      })
    })
  })

  describe('updateProfile - Update own profile', () => {
    it('should update user profile successfully', async () => {
      const ctx = createMockContext({ userId: 'user-123' })
      const caller = createCaller(ctx)

      const updatedUser = {
        id: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
        name: 'Updated Name',
        image: 'https://example.com/avatar.jpg',
        role: 'ADMIN',
      }

      ctx.db.user.update = vi.fn().mockResolvedValue(updatedUser)

      const result = await caller.updateProfile({
        name: 'Updated Name',
        image: 'https://example.com/avatar.jpg',
      })

      expect(ctx.db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          name: 'Updated Name',
          image: 'https://example.com/avatar.jpg',
        },
        select: expect.any(Object),
      })

      expect(result).toEqual(updatedUser)
    })

    it('should handle null values', async () => {
      const ctx = createMockContext()
      const caller = createCaller(ctx)

      ctx.db.user.update = vi.fn().mockResolvedValue({
        id: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
        name: null,
        image: null,
        role: 'ADMIN',
      })

      await caller.updateProfile({ name: null })

      expect(ctx.db.user.update).toHaveBeenCalled()
    })
  })

  describe('getAll - Get all users (Admin only)', () => {
    it('should return all users', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      const mockUsers = [
        {
          id: 'user-1',
          username: 'user1',
          email: 'user1@example.com',
          name: 'User One',
          role: 'GUEST',
          isActive: true,
          createdAt: new Date('2025-01-01'),
          updatedAt: new Date('2025-01-02'),
          lastLogin: new Date('2025-01-03'),
        },
        {
          id: 'user-2',
          username: 'user2',
          email: 'user2@example.com',
          name: 'User Two',
          role: 'POWER_USER',
          isActive: true,
          createdAt: new Date('2025-01-04'),
          updatedAt: new Date('2025-01-05'),
          lastLogin: new Date('2025-01-06'),
        },
      ]

      ctx.db.user.findMany = vi.fn().mockResolvedValue(mockUsers)

      const result = await caller.getAll()

      expect(ctx.db.user.findMany).toHaveBeenCalledWith({
        select: expect.any(Object),
        orderBy: { createdAt: 'desc' },
      })

      expect(result).toEqual(mockUsers)
      expect(result).toHaveLength(2)
    })
  })

  describe('getById - Get user by ID (Admin only)', () => {
    it('should return user when found', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      const mockUser = {
        id: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        role: 'GUEST',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLogin: new Date(),
      }

      ctx.db.user.findUnique = vi.fn().mockResolvedValue(mockUser)

      const result = await caller.getById({ id: 'user-123' })

      expect(ctx.db.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        select: expect.any(Object),
      })

      expect(result).toEqual(mockUser)
    })

    it('should throw error when user not found', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      ctx.db.user.findUnique = vi.fn().mockResolvedValue(null)

      await expect(caller.getById({ id: 'nonexistent' })).rejects.toThrow('User not found')
    })
  })

  describe('create - Create new user (Admin only)', () => {
    it('should create user successfully', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      const newUser = {
        username: 'newuser',
        email: 'newuser@example.com',
        name: 'New User',
        password: 'password123',
        role: 'GUEST' as const,
      }

      const createdUser = {
        id: 'new-user-id',
        username: newUser.username,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        isActive: true,
        createdAt: new Date(),
      }

      ctx.db.user.findFirst = vi.fn().mockResolvedValue(null)
      ctx.db.user.create = vi.fn().mockResolvedValue(createdUser)

      const bcryptHashSpy = vi.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-password' as any)

      const result = await caller.create(newUser)

      expect(ctx.db.user.findFirst).toHaveBeenCalled()
      expect(bcryptHashSpy).toHaveBeenCalledWith('password123', 12)
      expect(ctx.db.user.create).toHaveBeenCalled()
      expect(result).toEqual(createdUser)

      bcryptHashSpy.mockRestore()
    })

    it('should throw error when username already exists', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      ctx.db.user.findFirst = vi.fn().mockResolvedValue({ id: 'existing-user' })

      await expect(
        caller.create({
          username: 'existinguser',
          email: 'new@example.com',
          password: 'password123',
          role: 'GUEST',
        })
      ).rejects.toThrow('Username or email already exists')
    })
  })

  describe('update - Update user (Admin only)', () => {
    it('should update user successfully', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      const updatedUser = {
        id: 'user-123',
        username: 'updateduser',
        email: 'updated@example.com',
        name: 'Updated Name',
        role: 'POWER_USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLogin: new Date(),
      }

      ctx.db.user.findFirst = vi.fn().mockResolvedValue(null)
      ctx.db.user.update = vi.fn().mockResolvedValue(updatedUser)

      const result = await caller.update({
        id: 'user-123',
        username: 'updateduser',
        email: 'updated@example.com',
        name: 'Updated Name',
      })

      expect(ctx.db.user.update).toHaveBeenCalled()
      expect(result).toEqual(updatedUser)
    })

    it('should throw error when email already taken by another user', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      ctx.db.user.findFirst = vi.fn().mockResolvedValue({ id: 'other-user' })

      await expect(
        caller.update({
          id: 'user-123',
          email: 'taken@example.com',
        })
      ).rejects.toThrow('Username or email already exists')
    })
  })

  describe('updateRole - Update user role (Admin only)', () => {
    it('should update user role successfully', async () => {
      const ctx = createMockContext({ userId: 'admin-123', userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      const updatedUser = {
        id: 'user-456',
        username: 'targetuser',
        email: 'target@example.com',
        name: 'Target User',
        role: 'POWER_USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLogin: new Date(),
      }

      ctx.db.user.update = vi.fn().mockResolvedValue(updatedUser)

      const result = await caller.updateRole({
        userId: 'user-456',
        role: 'POWER_USER',
      })

      expect(ctx.db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-456' },
        data: { role: 'POWER_USER' },
        select: expect.any(Object),
      })

      expect(result).toEqual(updatedUser)
    })

    it('should prevent admin from changing their own role', async () => {
      const ctx = createMockContext({ userId: 'admin-123', userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      await expect(
        caller.updateRole({
          userId: 'admin-123',
          role: 'GUEST',
        })
      ).rejects.toThrow('Cannot change your own role')
    })
  })

  describe('resetPassword - Reset user password (Admin only)', () => {
    it('should reset password successfully', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      const updatedUser = {
        id: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
        mustChangePassword: true,
      }

      ctx.db.user.update = vi.fn().mockResolvedValue(updatedUser)
      const bcryptHashSpy = vi.spyOn(bcrypt, 'hash').mockResolvedValue('new-hashed-password' as any)

      const result = await caller.resetPassword({
        id: 'user-123',
        newPassword: 'newpassword123',
        mustChangePassword: true,
      })

      expect(bcryptHashSpy).toHaveBeenCalledWith('newpassword123', 12)
      expect(ctx.db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          passwordHash: 'new-hashed-password',
          mustChangePassword: true,
        },
        select: expect.any(Object),
      })

      expect(result).toEqual(updatedUser)

      bcryptHashSpy.mockRestore()
    })
  })

  describe('delete - Delete user (Admin only)', () => {
    it('should delete user successfully', async () => {
      const ctx = createMockContext({ userId: 'admin-123', userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      const deletedUser = {
        id: 'user-456',
        username: 'deleteduser',
        email: 'deleted@example.com',
      }

      ctx.db.user.delete = vi.fn().mockResolvedValue(deletedUser)

      const result = await caller.delete({ id: 'user-456' })

      expect(ctx.db.user.delete).toHaveBeenCalledWith({
        where: { id: 'user-456' },
        select: expect.any(Object),
      })

      expect(result).toEqual(deletedUser)
    })

    it('should prevent admin from deleting their own account', async () => {
      const ctx = createMockContext({ userId: 'admin-123', userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      await expect(caller.delete({ id: 'admin-123' })).rejects.toThrow('Cannot delete your own account')
    })
  })

  describe('bulkDeleteUsers - Bulk delete users (Admin only)', () => {
    it('should delete multiple users successfully', async () => {
      const ctx = createMockContext({ userId: 'admin-123', userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      ctx.db.user.deleteMany = vi.fn().mockResolvedValue({ count: 3 })

      const result = await caller.bulkDeleteUsers({
        userIds: ['user-1', 'user-2', 'user-3'],
      })

      expect(ctx.db.user.deleteMany).toHaveBeenCalledWith({
        where: {
          id: { in: ['user-1', 'user-2', 'user-3'] },
        },
      })

      expect(result).toEqual({ success: true })
    })

    it('should prevent admin from bulk deleting their own account', async () => {
      const ctx = createMockContext({ userId: 'admin-123', userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      await expect(
        caller.bulkDeleteUsers({
          userIds: ['user-1', 'admin-123', 'user-3'],
        })
      ).rejects.toThrow('Cannot delete your own account')
    })
  })

  describe('exportUsers - Export users (Admin only)', () => {
    const mockUsers = [
      {
        id: 'user-1',
        username: 'user1',
        email: 'user1@example.com',
        name: 'User One',
        role: 'GUEST',
        isActive: true,
        createdAt: new Date('2025-01-01T00:00:00Z'),
        updatedAt: new Date('2025-01-02T00:00:00Z'),
        lastLogin: new Date('2025-01-03T00:00:00Z'),
      },
    ]

    it('should export users as JSON', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      ctx.db.user.findMany = vi.fn().mockResolvedValue(mockUsers)

      const result = await caller.exportUsers({ format: 'json' })

      expect(result.mimeType).toBe('application/json')
      expect(result.filename).toMatch(/users_.*\.json/)
      expect(result.content).toContain('user1')
      expect(JSON.parse(result.content)).toHaveLength(1)
    })

    it('should export users as CSV', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      ctx.db.user.findMany = vi.fn().mockResolvedValue(mockUsers)

      const result = await caller.exportUsers({ format: 'csv' })

      expect(result.mimeType).toBe('text/csv')
      expect(result.filename).toMatch(/users_.*\.csv/)
      expect(result.content).toContain('ID,Username,Email')
      expect(result.content).toContain('user1')
      expect(result.content).toContain('user1@example.com')
    })
  })

  describe('changePassword - Change own password', () => {
    it('should change password successfully', async () => {
      const ctx = createMockContext({ userId: 'user-123' })
      const caller = createCaller(ctx)

      const user = {
        id: 'user-123',
        passwordHash: await bcrypt.hash('oldpassword', 12),
      }

      const updatedUser = {
        id: 'user-123',
        username: 'testuser',
        email: 'test@example.com',
      }

      ctx.db.user.findUnique = vi.fn().mockResolvedValue(user)
      ctx.db.user.update = vi.fn().mockResolvedValue(updatedUser)

      const bcryptCompareSpy = vi.spyOn(bcrypt, 'compare').mockResolvedValue(true as any)
      const bcryptHashSpy = vi.spyOn(bcrypt, 'hash').mockResolvedValue('new-hashed-password' as any)

      const result = await caller.changePassword({
        currentPassword: 'oldpassword',
        newPassword: 'newpassword123',
      })

      expect(bcryptCompareSpy).toHaveBeenCalledWith('oldpassword', user.passwordHash)
      expect(bcryptHashSpy).toHaveBeenCalledWith('newpassword123', 12)
      expect(ctx.db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          passwordHash: 'new-hashed-password',
          mustChangePassword: false,
        },
        select: expect.any(Object),
      })

      expect(result).toEqual(updatedUser)

      bcryptCompareSpy.mockRestore()
      bcryptHashSpy.mockRestore()
    })

    it('should throw error when current password is incorrect', async () => {
      const ctx = createMockContext({ userId: 'user-123' })
      const caller = createCaller(ctx)

      const user = {
        id: 'user-123',
        passwordHash: await bcrypt.hash('oldpassword', 12),
      }

      ctx.db.user.findUnique = vi.fn().mockResolvedValue(user)

      const bcryptCompareSpy = vi.spyOn(bcrypt, 'compare').mockResolvedValue(false as any)

      await expect(
        caller.changePassword({
          currentPassword: 'wrongpassword',
          newPassword: 'newpassword123',
        })
      ).rejects.toThrow('Current password is incorrect')

      bcryptCompareSpy.mockRestore()
    })
  })

  describe('getStats - Get user statistics (Admin only)', () => {
    it('should return comprehensive user statistics', async () => {
      const ctx = createMockContext({ userRole: 'ADMIN' })
      const caller = createCaller(ctx)

      ctx.db.user.count = vi
        .fn()
        .mockResolvedValueOnce(100) // total
        .mockResolvedValueOnce(5) // admins
        .mockResolvedValueOnce(15) // powerUsers
        .mockResolvedValueOnce(80) // guests
        .mockResolvedValueOnce(95) // active
        .mockResolvedValueOnce(5) // inactive
        .mockResolvedValueOnce(42) // recentLogins

      const result = await caller.getStats()

      expect(result).toEqual({
        total: 100,
        roles: {
          admins: 5,
          powerUsers: 15,
          guests: 80,
        },
        status: {
          active: 95,
          inactive: 5,
        },
        recentLogins: 42,
      })

      expect(ctx.db.user.count).toHaveBeenCalledTimes(7)
    })
  })
})
