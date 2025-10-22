import { describe, it, expect } from 'vitest'
import { z } from 'zod'
import { commonSchemas, objectSchemas, validationHelpers } from '@/shared/validationSchemas'

describe('validationSchemas', () => {
  describe('commonSchemas', () => {
    describe('id', () => {
      it('should validate object with id property', () => {
        const result = commonSchemas.id.parse({ id: 'test-id' })
        expect(result).toEqual({ id: 'test-id' })
      })

      it('should reject non-string id', () => {
        expect(() => commonSchemas.id.parse({ id: 123 })).toThrow()
      })

      it('should reject missing id', () => {
        expect(() => commonSchemas.id.parse({})).toThrow()
      })
    })

    describe('role', () => {
      it('should accept ADMIN', () => {
        const result = commonSchemas.role.parse('ADMIN')
        expect(result).toBe('ADMIN')
      })

      it('should accept POWER_USER', () => {
        const result = commonSchemas.role.parse('POWER_USER')
        expect(result).toBe('POWER_USER')
      })

      it('should accept GUEST', () => {
        const result = commonSchemas.role.parse('GUEST')
        expect(result).toBe('GUEST')
      })

      it('should reject invalid role', () => {
        expect(() => commonSchemas.role.parse('USER')).toThrow()
      })
    })

    describe('password', () => {
      it('should accept valid password', () => {
        const result = commonSchemas.password.parse('password123')
        expect(result).toBe('password123')
      })

      it('should reject password shorter than 6 characters', () => {
        expect(() => commonSchemas.password.parse('12345')).toThrow('Password must be at least 6 characters')
      })

      it('should reject password longer than 100 characters', () => {
        const longPassword = 'a'.repeat(101)
        expect(() => commonSchemas.password.parse(longPassword)).toThrow('Password must be less than 100 characters')
      })

      it('should accept password with exactly 6 characters', () => {
        const result = commonSchemas.password.parse('123456')
        expect(result).toBe('123456')
      })
    })

    describe('email', () => {
      it('should accept valid email', () => {
        const result = commonSchemas.email.parse('test@example.com')
        expect(result).toBe('test@example.com')
      })

      it('should reject invalid email format', () => {
        expect(() => commonSchemas.email.parse('invalid-email')).toThrow('Invalid email format')
      })

      it('should reject email longer than 255 characters', () => {
        const longEmail = 'a'.repeat(250) + '@test.com'
        expect(() => commonSchemas.email.parse(longEmail)).toThrow('Email must be less than 255 characters')
      })

      it('should accept email with subdomain', () => {
        const result = commonSchemas.email.parse('test@subdomain.example.com')
        expect(result).toBe('test@subdomain.example.com')
      })
    })

    describe('username', () => {
      it('should accept valid username', () => {
        const result = commonSchemas.username.parse('user_name-123')
        expect(result).toBe('user_name-123')
      })

      it('should reject username shorter than 3 characters', () => {
        expect(() => commonSchemas.username.parse('ab')).toThrow('Username must be at least 3 characters')
      })

      it('should reject username longer than 50 characters', () => {
        const longUsername = 'a'.repeat(51)
        expect(() => commonSchemas.username.parse(longUsername)).toThrow('Username must be less than 50 characters')
      })

      it('should reject username with spaces', () => {
        expect(() => commonSchemas.username.parse('user name')).toThrow('Username can only contain letters, numbers, hyphens, and underscores')
      })

      it('should reject username with special characters', () => {
        expect(() => commonSchemas.username.parse('user@name')).toThrow('Username can only contain letters, numbers, hyphens, and underscores')
      })

      it('should accept username with underscores', () => {
        const result = commonSchemas.username.parse('user_name')
        expect(result).toBe('user_name')
      })

      it('should accept username with hyphens', () => {
        const result = commonSchemas.username.parse('user-name')
        expect(result).toBe('user-name')
      })
    })

    describe('serviceStatus', () => {
      const validStatuses = ['ONLINE', 'OFFLINE', 'MAINTENANCE', 'ERROR', 'WARNING', 'TIMEOUT']

      validStatuses.forEach(status => {
        it(`should accept ${status}`, () => {
          const result = commonSchemas.serviceStatus.parse(status)
          expect(result).toBe(status)
        })
      })

      it('should reject invalid status', () => {
        expect(() => commonSchemas.serviceStatus.parse('INVALID')).toThrow()
      })
    })

    describe('notificationPriority', () => {
      const validPriorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT']

      validPriorities.forEach(priority => {
        it(`should accept ${priority}`, () => {
          const result = commonSchemas.notificationPriority.parse(priority)
          expect(result).toBe(priority)
        })
      })

      it('should reject invalid priority', () => {
        expect(() => commonSchemas.notificationPriority.parse('CRITICAL')).toThrow()
      })
    })

    describe('url', () => {
      it('should accept valid HTTP URL', () => {
        const result = commonSchemas.url.parse('http://example.com')
        expect(result).toBe('http://example.com')
      })

      it('should accept valid HTTPS URL', () => {
        const result = commonSchemas.url.parse('https://example.com')
        expect(result).toBe('https://example.com')
      })

      it('should reject invalid URL', () => {
        expect(() => commonSchemas.url.parse('not-a-url')).toThrow('Invalid URL format')
      })
    })

    describe('optionalUrl', () => {
      it('should accept valid URL', () => {
        const result = commonSchemas.optionalUrl.parse('https://example.com')
        expect(result).toBe('https://example.com')
      })

      it('should accept empty string', () => {
        const result = commonSchemas.optionalUrl.parse('')
        expect(result).toBe('')
      })

      it('should accept undefined', () => {
        const result = commonSchemas.optionalUrl.parse(undefined)
        expect(result).toBeUndefined()
      })
    })

    describe('positiveInt', () => {
      it('should accept positive integer', () => {
        const result = commonSchemas.positiveInt.parse(5)
        expect(result).toBe(5)
      })

      it('should reject zero', () => {
        expect(() => commonSchemas.positiveInt.parse(0)).toThrow('Must be a positive integer')
      })

      it('should reject negative integer', () => {
        expect(() => commonSchemas.positiveInt.parse(-5)).toThrow('Must be a positive integer')
      })

      it('should reject decimal', () => {
        expect(() => commonSchemas.positiveInt.parse(5.5)).toThrow()
      })
    })

    describe('nonNegativeInt', () => {
      it('should accept zero', () => {
        const result = commonSchemas.nonNegativeInt.parse(0)
        expect(result).toBe(0)
      })

      it('should accept positive integer', () => {
        const result = commonSchemas.nonNegativeInt.parse(5)
        expect(result).toBe(5)
      })

      it('should reject negative integer', () => {
        expect(() => commonSchemas.nonNegativeInt.parse(-5)).toThrow('Must be a non-negative integer')
      })

      it('should reject decimal', () => {
        expect(() => commonSchemas.nonNegativeInt.parse(5.5)).toThrow()
      })
    })
  })

  describe('objectSchemas', () => {
    describe('createUser', () => {
      it('should validate complete user creation', () => {
        const userData = {
          username: 'testuser',
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123',
          role: 'GUEST' as const
        }
        const result = objectSchemas.createUser.parse(userData)
        expect(result).toEqual(userData)
      })

      it('should apply default role as GUEST', () => {
        const userData = {
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123'
        }
        const result = objectSchemas.createUser.parse(userData)
        expect(result.role).toBe('GUEST')
      })

      it('should accept optional name', () => {
        const userData = {
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123'
        }
        const result = objectSchemas.createUser.parse(userData)
        expect(result.name).toBeUndefined()
      })

      it('should reject invalid email', () => {
        const userData = {
          username: 'testuser',
          email: 'invalid-email',
          password: 'password123'
        }
        expect(() => objectSchemas.createUser.parse(userData)).toThrow()
      })
    })

    describe('updateUser', () => {
      it('should validate user update with all fields', () => {
        const updateData = {
          id: 'user-123',
          username: 'newusername',
          email: 'new@example.com',
          name: 'New Name',
          role: 'POWER_USER' as const,
          isActive: true
        }
        const result = objectSchemas.updateUser.parse(updateData)
        expect(result).toEqual(updateData)
      })

      it('should accept partial update with only id', () => {
        const updateData = { id: 'user-123' }
        const result = objectSchemas.updateUser.parse(updateData)
        expect(result).toEqual(updateData)
      })

      it('should accept partial update with some fields', () => {
        const updateData = {
          id: 'user-123',
          email: 'updated@example.com',
          isActive: false
        }
        const result = objectSchemas.updateUser.parse(updateData)
        expect(result).toEqual(updateData)
      })
    })

    describe('createService', () => {
      it('should validate complete service creation', () => {
        const serviceData = {
          name: 'Test Service',
          url: 'https://example.com',
          description: 'Test description',
          category: 'web',
          status: 'ONLINE' as const,
          healthCheckUrl: 'https://example.com/health',
          expectedResponseTime: 1000,
          retryAttempts: 3,
          timeout: 5000
        }
        const result = objectSchemas.createService.parse(serviceData)
        expect(result).toEqual(serviceData)
      })

      it('should apply default status as ONLINE', () => {
        const serviceData = {
          name: 'Test Service',
          url: 'https://example.com',
          description: 'Test description',
          category: 'web'
        }
        const result = objectSchemas.createService.parse(serviceData)
        expect(result.status).toBe('ONLINE')
      })

      it('should reject invalid retry attempts (>10)', () => {
        const serviceData = {
          name: 'Test Service',
          url: 'https://example.com',
          description: 'Test description',
          category: 'web',
          retryAttempts: 15
        }
        expect(() => objectSchemas.createService.parse(serviceData)).toThrow()
      })
    })

    describe('getStatusHistory', () => {
      it('should accept valid time range', () => {
        const historyData = {
          serviceId: 'service-123',
          timeRange: '7d' as const
        }
        const result = objectSchemas.getStatusHistory.parse(historyData)
        expect(result).toEqual(historyData)
      })

      it('should apply default time range as 24h', () => {
        const historyData = { serviceId: 'service-123' }
        const result = objectSchemas.getStatusHistory.parse(historyData)
        expect(result.timeRange).toBe('24h')
      })

      it('should reject invalid time range', () => {
        const historyData = {
          serviceId: 'service-123',
          timeRange: '90d'
        }
        expect(() => objectSchemas.getStatusHistory.parse(historyData)).toThrow()
      })
    })

    describe('createNotification', () => {
      it('should validate complete notification creation', () => {
        const notificationData = {
          userId: 'user-123',
          type: 'service_down' as const,
          title: 'Service Alert',
          message: 'Service is down',
          serviceId: 'service-456',
          priority: 'high' as const,
          category: 'service' as const
        }
        const result = objectSchemas.createNotification.parse(notificationData)
        expect(result).toEqual(notificationData)
      })

      it('should apply default priority as medium', () => {
        const notificationData = {
          userId: 'user-123',
          type: 'info' as const,
          title: 'Info',
          message: 'Information message'
        }
        const result = objectSchemas.createNotification.parse(notificationData)
        expect(result.priority).toBe('medium')
      })

      it('should apply default category as system', () => {
        const notificationData = {
          userId: 'user-123',
          type: 'info' as const,
          title: 'Info',
          message: 'Information message'
        }
        const result = objectSchemas.createNotification.parse(notificationData)
        expect(result.category).toBe('system')
      })
    })
  })

  describe('validationHelpers', () => {
    describe('validateIds', () => {
      it('should validate array of valid IDs', () => {
        const ids = [{ id: 'id1' }, { id: 'id2' }, { id: 'id3' }]
        const result = validationHelpers.validateIds(ids)
        expect(result).toEqual(ids)
      })

      it('should reject invalid ID structure', () => {
        const ids = [{ id: 'id1' }, { notId: 'id2' }] as any
        expect(() => validationHelpers.validateIds(ids)).toThrow()
      })

      it('should accept empty array', () => {
        const ids: any[] = []
        const result = validationHelpers.validateIds(ids)
        expect(result).toEqual([])
      })
    })

    describe('canAssignRole', () => {
      it('should allow ADMIN to assign ADMIN', () => {
        expect(validationHelpers.canAssignRole('ADMIN', 'ADMIN')).toBe(true)
      })

      it('should allow ADMIN to assign POWER_USER', () => {
        expect(validationHelpers.canAssignRole('ADMIN', 'POWER_USER')).toBe(true)
      })

      it('should allow ADMIN to assign GUEST', () => {
        expect(validationHelpers.canAssignRole('ADMIN', 'GUEST')).toBe(true)
      })

      it('should allow POWER_USER to assign POWER_USER', () => {
        expect(validationHelpers.canAssignRole('POWER_USER', 'POWER_USER')).toBe(true)
      })

      it('should allow POWER_USER to assign GUEST', () => {
        expect(validationHelpers.canAssignRole('POWER_USER', 'GUEST')).toBe(true)
      })

      it('should not allow POWER_USER to assign ADMIN', () => {
        expect(validationHelpers.canAssignRole('POWER_USER', 'ADMIN')).toBe(false)
      })

      it('should allow GUEST to assign GUEST', () => {
        expect(validationHelpers.canAssignRole('GUEST', 'GUEST')).toBe(true)
      })

      it('should not allow GUEST to assign POWER_USER', () => {
        expect(validationHelpers.canAssignRole('GUEST', 'POWER_USER')).toBe(false)
      })

      it('should not allow GUEST to assign ADMIN', () => {
        expect(validationHelpers.canAssignRole('GUEST', 'ADMIN')).toBe(false)
      })

      it('should handle invalid role gracefully', () => {
        expect(validationHelpers.canAssignRole('INVALID', 'ADMIN')).toBe(false)
      })
    })

    describe('sanitizeString', () => {
      it('should trim whitespace from both ends', () => {
        const result = validationHelpers.sanitizeString('  test  ')
        expect(result).toBe('test')
      })

      it('should replace multiple spaces with single space', () => {
        const result = validationHelpers.sanitizeString('test    string    here')
        expect(result).toBe('test string here')
      })

      it('should handle tabs and newlines', () => {
        const result = validationHelpers.sanitizeString('test\t\tstring\n\nhere')
        expect(result).toBe('test string here')
      })

      it('should handle already clean string', () => {
        const result = validationHelpers.sanitizeString('clean string')
        expect(result).toBe('clean string')
      })

      it('should handle empty string', () => {
        const result = validationHelpers.sanitizeString('')
        expect(result).toBe('')
      })

      it('should handle string with only whitespace', () => {
        const result = validationHelpers.sanitizeString('   ')
        expect(result).toBe('')
      })
    })
  })

  describe('schema integration tests', () => {
    it('should work with nested schema validation', () => {
      const resetPasswordData = {
        id: { id: 'user-123' },
        newPassword: 'newpassword123'
      }
      const result = objectSchemas.resetPassword.parse(resetPasswordData)
      expect(result).toEqual(resetPasswordData)
    })

    it('should properly validate service update partial data', () => {
      const updateData = {
        id: 'service-123',
        name: 'Updated Service Name'
      }
      const result = objectSchemas.updateService.parse(updateData)
      expect(result).toEqual(updateData)
    })
  })
})
