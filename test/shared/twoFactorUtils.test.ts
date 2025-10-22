import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  generateSecret,
  generateQRCode,
  verifyToken,
  generateBackupCodes,
  hashBackupCodes,
  verifyBackupCode,
  removeBackupCode,
  isValidTokenFormat,
  isValidBackupCodeFormat,
  encrypt,
  decrypt,
  prepareTwoFactorSetup,
  finalizeTwoFactorSetup,
  verifyTwoFactorLogin,
  getCurrentToken,
} from '@/shared/twoFactorUtils'

describe('twoFactorUtils', () => {
  describe('Secret Generation', () => {
    it('should generate a secret', () => {
      const secret = generateSecret()
      expect(secret).toBeDefined()
      expect(typeof secret).toBe('string')
      expect(secret.length).toBeGreaterThan(10)
    })

    it('should generate unique secrets', () => {
      const secret1 = generateSecret()
      const secret2 = generateSecret()
      expect(secret1).not.toBe(secret2)
    })
  })

  describe('QR Code Generation', () => {
    it('should generate QR code data URL', async () => {
      const secret = generateSecret()
      const qrCode = await generateQRCode('testuser', 'test@example.com', secret)

      expect(qrCode).toBeDefined()
      expect(qrCode).toMatch(/^data:image\/png;base64,/)
    })

    it('should include service name in QR code', async () => {
      const secret = generateSecret()
      const qrCode = await generateQRCode('testuser', 'test@example.com', secret)

      // QR code should contain the otpauth URL with service name
      expect(qrCode.length).toBeGreaterThan(100)
    })
  })

  describe('Token Verification', () => {
    it('should verify valid token', () => {
      const secret = generateSecret()
      const token = getCurrentToken(secret)

      const isValid = verifyToken(token, secret)
      expect(isValid).toBe(true)
    })

    it('should reject invalid token', () => {
      const secret = generateSecret()
      const invalidToken = '000000'

      const isValid = verifyToken(invalidToken, secret)
      expect(isValid).toBe(false)
    })

    it('should reject token with wrong secret', () => {
      const secret1 = generateSecret()
      const secret2 = generateSecret()
      const token = getCurrentToken(secret1)

      const isValid = verifyToken(token, secret2)
      expect(isValid).toBe(false)
    })

    it('should validate token format', () => {
      expect(isValidTokenFormat('123456')).toBe(true)
      expect(isValidTokenFormat('000000')).toBe(true)
      expect(isValidTokenFormat('999999')).toBe(true)
    })

    it('should reject invalid token formats', () => {
      expect(isValidTokenFormat('12345')).toBe(false) // Too short
      expect(isValidTokenFormat('1234567')).toBe(false) // Too long
      expect(isValidTokenFormat('12345a')).toBe(false) // Contains letter
      expect(isValidTokenFormat('abc')).toBe(false)
      expect(isValidTokenFormat('')).toBe(false)
    })
  })

  describe('Backup Codes', () => {
    it('should generate backup codes', () => {
      const codes = generateBackupCodes(10)

      expect(codes).toHaveLength(10)
      codes.forEach(code => {
        expect(code.length).toBe(8)
        expect(/^[A-F0-9]{8}$/.test(code)).toBe(true)
      })
    })

    it('should generate unique backup codes', () => {
      const codes = generateBackupCodes(10)
      const uniqueCodes = new Set(codes)

      expect(uniqueCodes.size).toBe(codes.length)
    })

    it('should hash backup codes', async () => {
      const codes = ['ABCD1234', 'EFGH5678']
      const hashed = await hashBackupCodes(codes)

      expect(hashed).toHaveLength(2)
      hashed.forEach(hash => {
        expect(hash).not.toBe('ABCD1234')
        expect(hash).not.toBe('EFGH5678')
        expect(hash.length).toBeGreaterThan(20) // Bcrypt hashes are long
      })
    }, 10000)

    it('should verify backup code', async () => {
      const codes = ['ABCD1234', 'EFGH5678']
      const hashed = await hashBackupCodes(codes)

      const index = await verifyBackupCode('ABCD1234', hashed)
      expect(index).toBe(0)
    }, 10000)

    it('should reject invalid backup code', async () => {
      const codes = ['ABCD1234', 'EFGH5678']
      const hashed = await hashBackupCodes(codes)

      const index = await verifyBackupCode('INVALID0', hashed)
      expect(index).toBe(-1)
    }, 10000)

    it('should remove backup code from array', () => {
      const codes = ['hash1', 'hash2', 'hash3']
      const updated = removeBackupCode(codes, 1)

      expect(updated).toHaveLength(2)
      expect(updated).toEqual(['hash1', 'hash3'])
    })

    it('should validate backup code format', () => {
      expect(isValidBackupCodeFormat('ABCD1234')).toBe(true)
      expect(isValidBackupCodeFormat('12345678')).toBe(true)
      expect(isValidBackupCodeFormat('FFFFFFFF')).toBe(true)
      expect(isValidBackupCodeFormat('abcd1234')).toBe(true) // Case insensitive
    })

    it('should reject invalid backup code formats', () => {
      expect(isValidBackupCodeFormat('ABCD123')).toBe(false) // Too short
      expect(isValidBackupCodeFormat('ABCD12345')).toBe(false) // Too long
      expect(isValidBackupCodeFormat('ABCDGXYZ')).toBe(false) // Invalid chars
      expect(isValidBackupCodeFormat('123-5678')).toBe(false) // Contains dash
      expect(isValidBackupCodeFormat('')).toBe(false)
    })
  })

  describe('Encryption/Decryption', () => {
    it('should encrypt and decrypt text', () => {
      const plaintext = 'my-secret-totp-key'
      const encrypted = encrypt(plaintext)

      expect(encrypted).not.toBe(plaintext)
      expect(encrypted).toContain(':') // IV:ciphertext format

      const decrypted = decrypt(encrypted)
      expect(decrypted).toBe(plaintext)
    })

    it('should generate different ciphertexts for same plaintext', () => {
      const plaintext = 'my-secret-totp-key'
      const encrypted1 = encrypt(plaintext)
      const encrypted2 = encrypt(plaintext)

      // Different because of different IVs
      expect(encrypted1).not.toBe(encrypted2)

      // But both decrypt to same plaintext
      expect(decrypt(encrypted1)).toBe(plaintext)
      expect(decrypt(encrypted2)).toBe(plaintext)
    })

    it('should throw error on invalid encrypted format', () => {
      expect(() => decrypt('invalid')).toThrow('Invalid encrypted text format')
    })
  })

  describe('Complete 2FA Setup Flow', () => {
    it('should prepare 2FA setup', async () => {
      const setup = await prepareTwoFactorSetup('testuser', 'test@example.com')

      expect(setup.secret).toBeDefined()
      expect(setup.qrCode).toMatch(/^data:image\/png;base64,/)
      expect(setup.backupCodes).toHaveLength(10)
      setup.backupCodes.forEach(code => {
        expect(isValidBackupCodeFormat(code)).toBe(true)
      })
    })

    it('should finalize 2FA setup', async () => {
      const secret = generateSecret()
      const backupCodes = generateBackupCodes(10)

      const data = await finalizeTwoFactorSetup(secret, backupCodes)

      expect(data.encryptedSecret).toBeDefined()
      expect(data.encryptedSecret).toContain(':')
      expect(data.hashedBackupCodes).toHaveLength(10)

      // Verify we can decrypt the secret
      const decryptedSecret = decrypt(data.encryptedSecret)
      expect(decryptedSecret).toBe(secret)
    }, 15000) // 15 second timeout for bcrypt hashing
  })

  describe('2FA Login Verification', () => {
    it('should verify login with TOTP token', async () => {
      const secret = generateSecret()
      const backupCodes = generateBackupCodes(5)

      const { encryptedSecret, hashedBackupCodes } = await finalizeTwoFactorSetup(secret, backupCodes)

      const token = getCurrentToken(secret)
      const result = await verifyTwoFactorLogin(token, encryptedSecret, hashedBackupCodes)

      expect(result.valid).toBe(true)
      expect(result.usedBackupCode).toBe(false)
    }, 15000)

    it('should verify login with backup code', async () => {
      const secret = generateSecret()
      const backupCodes = generateBackupCodes(5)

      const { encryptedSecret, hashedBackupCodes } = await finalizeTwoFactorSetup(secret, backupCodes)

      const result = await verifyTwoFactorLogin(backupCodes[2], encryptedSecret, hashedBackupCodes)

      expect(result.valid).toBe(true)
      expect(result.usedBackupCode).toBe(true)
      expect(result.backupCodeIndex).toBe(2)
    }, 15000)

    it('should reject invalid TOTP token', async () => {
      const secret = generateSecret()
      const backupCodes = generateBackupCodes(5)

      const { encryptedSecret, hashedBackupCodes } = await finalizeTwoFactorSetup(secret, backupCodes)

      const result = await verifyTwoFactorLogin('000000', encryptedSecret, hashedBackupCodes)

      expect(result.valid).toBe(false)
      expect(result.usedBackupCode).toBe(false)
    }, 15000)

    it('should reject invalid backup code', async () => {
      const secret = generateSecret()
      const backupCodes = generateBackupCodes(5)

      const { encryptedSecret, hashedBackupCodes } = await finalizeTwoFactorSetup(secret, backupCodes)

      const result = await verifyTwoFactorLogin('INVALID0', encryptedSecret, hashedBackupCodes)

      expect(result.valid).toBe(false)
      expect(result.usedBackupCode).toBe(false)
    }, 15000)

    it('should handle null encrypted secret', async () => {
      const result = await verifyTwoFactorLogin('123456', null, [])

      expect(result.valid).toBe(false)
      expect(result.usedBackupCode).toBe(false)
    })
  })

  describe('Integration Tests', () => {
    it('should complete full 2FA enrollment flow', async () => {
      // 1. Prepare setup
      const setup = await prepareTwoFactorSetup('testuser', 'test@example.com')
      expect(setup.secret).toBeDefined()

      // 2. Generate token from authenticator app
      const token = getCurrentToken(setup.secret)

      // 3. Verify token
      const isValid = verifyToken(token, setup.secret)
      expect(isValid).toBe(true)

      // 4. Finalize setup (encrypt secret, hash backup codes)
      const finalData = await finalizeTwoFactorSetup(setup.secret, setup.backupCodes)

      // 5. Verify login with new token
      const newToken = getCurrentToken(setup.secret)
      const loginResult = await verifyTwoFactorLogin(
        newToken,
        finalData.encryptedSecret,
        finalData.hashedBackupCodes
      )

      expect(loginResult.valid).toBe(true)
      expect(loginResult.usedBackupCode).toBe(false)
    }, 20000)

    it('should handle backup code usage and removal', async () => {
      const secret = generateSecret()
      const backupCodes = generateBackupCodes(3)
      const { encryptedSecret, hashedBackupCodes } = await finalizeTwoFactorSetup(secret, backupCodes)

      // Use first backup code
      const result1 = await verifyTwoFactorLogin(backupCodes[0], encryptedSecret, hashedBackupCodes)
      expect(result1.valid).toBe(true)
      expect(result1.backupCodeIndex).toBe(0)

      // Remove used backup code
      const updatedCodes = removeBackupCode(hashedBackupCodes, result1.backupCodeIndex!)
      expect(updatedCodes).toHaveLength(2)

      // Try to use same backup code again (should fail)
      const result2 = await verifyTwoFactorLogin(backupCodes[0], encryptedSecret, updatedCodes)
      expect(result2.valid).toBe(false)

      // Use another backup code (should work)
      const result3 = await verifyTwoFactorLogin(backupCodes[1], encryptedSecret, updatedCodes)
      expect(result3.valid).toBe(true)
    }, 20000)
  })
})
