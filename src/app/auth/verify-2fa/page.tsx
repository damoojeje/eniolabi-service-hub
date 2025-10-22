'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { trpc } from '@/lib/trpc'
import { ShieldCheckIcon, KeyIcon } from '@heroicons/react/24/outline'

function VerifyTwoFactorContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userId = searchParams.get('userId')

  const [token, setToken] = useState('')
  const [isBackupCode, setIsBackupCode] = useState(false)
  const [error, setError] = useState('')

  const verifyMutation = trpc.twoFactor.verifyLoginToken.useMutation({
    onSuccess: (data) => {
      if (data.usedBackupCode) {
        alert(`Backup code accepted. ${data.remainingBackupCodes} backup codes remaining.`)
      }
      // Redirect to dashboard after successful verification
      router.push('/dashboard')
    },
    onError: (error) => {
      setError(error.message)
      setToken('')
    },
  })

  const handleVerify = () => {
    if (!token) {
      setError('Please enter a verification code')
      return
    }

    if (!isBackupCode && token.length !== 6) {
      setError('Verification code must be 6 digits')
      return
    }

    if (isBackupCode && token.length !== 8) {
      setError('Backup code must be 8 characters')
      return
    }

    setError('')
    verifyMutation.mutate({ token, userId })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleVerify()
    }
  }

  // Auto-submit when 6 digits are entered (for TOTP)
  useEffect(() => {
    if (!isBackupCode && token.length === 6) {
      handleVerify()
    }
  }, [token, isBackupCode])

  if (!userId) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Invalid verification request</p>
          <button
            onClick={() => router.push('/auth/signin')}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            Return to sign in
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <ShieldCheckIcon className="h-16 w-16 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Two-Factor Authentication
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Enter the 6-digit code from your authenticator app
            </p>
          </div>

          {/* Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {isBackupCode ? 'Backup Code' : 'Verification Code'}
            </label>
            <input
              type="text"
              value={token}
              onChange={(e) => {
                const value = isBackupCode
                  ? e.target.value.toUpperCase().replace(/[^A-F0-9]/g, '').slice(0, 8)
                  : e.target.value.replace(/\D/g, '').slice(0, 6)
                setToken(value)
                setError('')
              }}
              onKeyPress={handleKeyPress}
              placeholder={isBackupCode ? 'XXXXXXXX' : '000000'}
              className="block w-full px-4 py-3 text-2xl text-center tracking-widest border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              maxLength={isBackupCode ? 8 : 6}
              autoFocus
            />
            {error && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleVerify}
              disabled={verifyMutation.isPending || !token}
              className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {verifyMutation.isPending ? 'Verifying...' : 'Verify'}
            </button>

            <button
              onClick={() => {
                setIsBackupCode(!isBackupCode)
                setToken('')
                setError('')
              }}
              className="w-full px-4 py-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              {isBackupCode ? 'Use authenticator app instead' : 'Use backup code instead'}
            </button>
          </div>

          {/* Info */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-start text-sm text-gray-600 dark:text-gray-400">
              <KeyIcon className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  Lost your device?
                </p>
                <p>
                  Use one of your backup codes to access your account. Each backup code can only be used once.
                </p>
              </div>
            </div>
          </div>

          {/* Cancel */}
          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/auth/signin')}
              className="text-sm text-gray-600 hover:text-gray-700 dark:text-gray-400"
            >
              Cancel and return to sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function VerifyTwoFactorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    }>
      <VerifyTwoFactorContent />
    </Suspense>
  )
}
