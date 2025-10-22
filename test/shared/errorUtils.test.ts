import { describe, it, expect, vi, beforeEach } from 'vitest'
import { TRPCError } from '@trpc/server'
import { errors, errorHelpers, errorMessages } from '@/shared/errorUtils'

describe('errorUtils', () => {
  describe('errors - Error Factory Functions', () => {
    describe('notFound', () => {
      it('should create a NOT_FOUND error with default message', () => {
        const error = errors.notFound()
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('Resource not found')
      })

      it('should create a NOT_FOUND error with custom message', () => {
        const error = errors.notFound('Custom resource not found')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('Custom resource not found')
      })
    })

    describe('userNotFound', () => {
      it('should create error without ID', () => {
        const error = errors.userNotFound()
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('User not found')
      })

      it('should create error with ID', () => {
        const error = errors.userNotFound('user-123')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('User with ID "user-123" not found')
      })
    })

    describe('serviceNotFound', () => {
      it('should create error without ID', () => {
        const error = errors.serviceNotFound()
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('Service not found')
      })

      it('should create error with ID', () => {
        const error = errors.serviceNotFound('service-456')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('Service with ID "service-456" not found')
      })
    })

    describe('notificationNotFound', () => {
      it('should create error without ID', () => {
        const error = errors.notificationNotFound()
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('Notification not found')
      })

      it('should create error with ID', () => {
        const error = errors.notificationNotFound('notif-789')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('NOT_FOUND')
        expect(error.message).toBe('Notification with ID "notif-789" not found')
      })
    })

    describe('insufficientPermissions', () => {
      it('should create FORBIDDEN error with action', () => {
        const error = errors.insufficientPermissions('delete users')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('FORBIDDEN')
        expect(error.message).toBe('Insufficient permissions to delete users')
      })
    })

    describe('cannotModifyOwnAccount', () => {
      it('should create BAD_REQUEST error with action', () => {
        const error = errors.cannotModifyOwnAccount('delete')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('BAD_REQUEST')
        expect(error.message).toBe('Cannot delete your own account')
      })
    })

    describe('userAlreadyExists', () => {
      it('should create CONFLICT error with field and value', () => {
        const error = errors.userAlreadyExists('email', 'test@example.com')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('CONFLICT')
        expect(error.message).toBe('User with email "test@example.com" already exists')
      })
    })

    describe('invalidCredentials', () => {
      it('should create UNAUTHORIZED error', () => {
        const error = errors.invalidCredentials()
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('UNAUTHORIZED')
        expect(error.message).toBe('Invalid credentials')
      })
    })

    describe('authenticationRequired', () => {
      it('should create UNAUTHORIZED error', () => {
        const error = errors.authenticationRequired()
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('UNAUTHORIZED')
        expect(error.message).toBe('Authentication required')
      })
    })

    describe('validationError', () => {
      it('should create BAD_REQUEST error with message', () => {
        const error = errors.validationError('Email format is invalid')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('BAD_REQUEST')
        expect(error.message).toBe('Validation error: Email format is invalid')
      })
    })

    describe('serviceOperationError', () => {
      it('should create error without additional error message', () => {
        const error = errors.serviceOperationError('restart', 'nginx')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('INTERNAL_SERVER_ERROR')
        expect(error.message).toBe('Failed to restart service "nginx"')
      })

      it('should create error with additional error message', () => {
        const error = errors.serviceOperationError('restart', 'nginx', 'Connection timeout')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('INTERNAL_SERVER_ERROR')
        expect(error.message).toBe('Failed to restart service "nginx": Connection timeout')
      })
    })

    describe('databaseError', () => {
      it('should create INTERNAL_SERVER_ERROR with operation', () => {
        const error = errors.databaseError('insert')
        expect(error).toBeInstanceOf(TRPCError)
        expect(error.code).toBe('INTERNAL_SERVER_ERROR')
        expect(error.message).toBe('Database insert failed')
      })
    })
  })

  describe('errorHelpers - Permission and Safety Helpers', () => {
    describe('checkUserModificationPermissions', () => {
      it('should throw error when user tries to delete their own account', () => {
        expect(() => {
          errorHelpers.checkUserModificationPermissions(
            'user-123',
            'user-123',
            'ADMIN',
            'delete'
          )
        }).toThrowError('Cannot delete your own account')
      })

      it('should throw error when user tries to deactivate their own account', () => {
        expect(() => {
          errorHelpers.checkUserModificationPermissions(
            'user-123',
            'user-123',
            'ADMIN',
            'deactivate'
          )
        }).toThrowError('Cannot deactivate your own account')
      })

      it('should allow user to update their own account', () => {
        expect(() => {
          errorHelpers.checkUserModificationPermissions(
            'user-123',
            'user-123',
            'USER',
            'update'
          )
        }).not.toThrow()
      })

      it('should throw error when non-admin tries to modify other user', () => {
        expect(() => {
          errorHelpers.checkUserModificationPermissions(
            'user-123',
            'user-456',
            'USER',
            'update'
          )
        }).toThrowError('Insufficient permissions to update other users')
      })

      it('should allow admin to modify other users', () => {
        expect(() => {
          errorHelpers.checkUserModificationPermissions(
            'admin-123',
            'user-456',
            'ADMIN',
            'update'
          )
        }).not.toThrow()
      })
    })

    describe('requireRole', () => {
      it('should throw error when user role does not match single required role', () => {
        expect(() => {
          errorHelpers.requireRole('USER', 'ADMIN', 'access admin panel')
        }).toThrowError('Insufficient permissions to access admin panel')
      })

      it('should not throw when user role matches single required role', () => {
        expect(() => {
          errorHelpers.requireRole('ADMIN', 'ADMIN', 'access admin panel')
        }).not.toThrow()
      })

      it('should throw error when user role not in array of required roles', () => {
        expect(() => {
          errorHelpers.requireRole('USER', ['ADMIN', 'POWER_USER'], 'manage services')
        }).toThrowError('Insufficient permissions to manage services')
      })

      it('should not throw when user role is in array of required roles', () => {
        expect(() => {
          errorHelpers.requireRole('POWER_USER', ['ADMIN', 'POWER_USER'], 'manage services')
        }).not.toThrow()
      })
    })

    describe('requireAdmin', () => {
      it('should throw error when user is not admin', () => {
        expect(() => {
          errorHelpers.requireAdmin('USER', 'delete all users')
        }).toThrowError('Insufficient permissions to delete all users')
      })

      it('should not throw when user is admin', () => {
        expect(() => {
          errorHelpers.requireAdmin('ADMIN', 'delete all users')
        }).not.toThrow()
      })
    })

    describe('requireServiceManagement', () => {
      it('should throw error when user is regular user', () => {
        expect(() => {
          errorHelpers.requireServiceManagement('USER', 'restart')
        }).toThrowError('Insufficient permissions to restart services')
      })

      it('should allow admin to manage services', () => {
        expect(() => {
          errorHelpers.requireServiceManagement('ADMIN', 'restart')
        }).not.toThrow()
      })

      it('should allow power user to manage services', () => {
        expect(() => {
          errorHelpers.requireServiceManagement('POWER_USER', 'restart')
        }).not.toThrow()
      })
    })

    describe('handlePrismaError', () => {
      beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
      })

      it('should handle unique constraint violation (P2002)', () => {
        const prismaError = {
          code: 'P2002',
          meta: { target: ['email'] }
        }

        expect(() => {
          errorHelpers.handlePrismaError(prismaError, 'create user')
        }).toThrowError('email already exists')
      })

      it('should handle P2002 without target field', () => {
        const prismaError = {
          code: 'P2002',
          meta: {}
        }

        expect(() => {
          errorHelpers.handlePrismaError(prismaError, 'create user')
        }).toThrowError('field already exists')
      })

      it('should handle record not found (P2025)', () => {
        const prismaError = {
          code: 'P2025'
        }

        expect(() => {
          errorHelpers.handlePrismaError(prismaError, 'update user')
        }).toThrowError('Record not found')
      })

      it('should handle generic prisma error', () => {
        const prismaError = {
          code: 'P2003'
        }

        expect(() => {
          errorHelpers.handlePrismaError(prismaError, 'delete user')
        }).toThrowError('Database delete user failed')
      })
    })

    describe('safeExecute', () => {
      beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
      })

      it('should execute operation successfully', async () => {
        const operation = vi.fn().mockResolvedValue('success')
        const result = await errorHelpers.safeExecute(operation, 'test operation')

        expect(result).toBe('success')
        expect(operation).toHaveBeenCalledTimes(1)
      })

      it('should re-throw TRPCError without modification', async () => {
        const tRPCError = new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found'
        })
        const operation = vi.fn().mockRejectedValue(tRPCError)

        await expect(
          errorHelpers.safeExecute(operation, 'find user')
        ).rejects.toThrowError('User not found')
      })

      it('should handle Prisma errors', async () => {
        const prismaError = {
          code: 'P2002',
          meta: { target: ['email'] }
        }
        const operation = vi.fn().mockRejectedValue(prismaError)

        await expect(
          errorHelpers.safeExecute(operation, 'create user')
        ).rejects.toThrowError('email already exists')
      })

      it('should handle generic errors', async () => {
        const genericError = new Error('Unexpected error')
        const operation = vi.fn().mockRejectedValue(genericError)

        await expect(
          errorHelpers.safeExecute(operation, 'process data')
        ).rejects.toThrowError('process data failed')
      })

      it('should handle errors without code property', async () => {
        const error = { message: 'Some error' }
        const operation = vi.fn().mockRejectedValue(error)

        await expect(
          errorHelpers.safeExecute(operation, 'custom operation')
        ).rejects.toThrowError('custom operation failed')
      })
    })
  })

  describe('errorMessages - Common Error Messages', () => {
    it('should contain all expected error messages', () => {
      expect(errorMessages.GENERIC).toBe('An unexpected error occurred')
      expect(errorMessages.NETWORK).toBe('Network error occurred')
      expect(errorMessages.TIMEOUT).toBe('Request timed out')
      expect(errorMessages.INVALID_INPUT).toBe('Invalid input provided')
      expect(errorMessages.RESOURCE_NOT_FOUND).toBe('Requested resource not found')
      expect(errorMessages.PERMISSION_DENIED).toBe('Permission denied')
      expect(errorMessages.AUTHENTICATION_FAILED).toBe('Authentication failed')
      expect(errorMessages.VALIDATION_FAILED).toBe('Validation failed')
      expect(errorMessages.OPERATION_FAILED).toBe('Operation failed')
    })

    it('should have 9 error message constants', () => {
      expect(Object.keys(errorMessages)).toHaveLength(9)
    })
  })
})
