'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc'
import BackButton from '@/components/navigation/BackButton'
import {
  ShieldCheckIcon,
  KeyIcon,
  QrCodeIcon,
  DocumentDuplicateIcon,
  XMarkIcon,
  LockClosedIcon,
  UserIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'
import SessionsModal from '@/components/modals/SessionsModal'
import LoginHistoryModal from '@/components/modals/LoginHistoryModal'
import { useNotifications } from '@/contexts/NotificationContext'

export default function SecuritySettingsPage() {
  const router = useRouter()
  const { addToast } = useNotifications()
  const [showSetup, setShowSetup] = useState(false)
  const [setupData, setSetupData] = useState<{
    qrCode: string
    secret: string
    backupCodes: string[]
  } | null>(null)
  const [verificationToken, setVerificationToken] = useState('')
  const [showBackupCodes, setShowBackupCodes] = useState(false)
  const [disableToken, setDisableToken] = useState('')
  const [showDisableModal, setShowDisableModal] = useState(false)
  
  // Password change states
  const [showPasswordChange, setShowPasswordChange] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Session and history modals
  const [showSessionsModal, setShowSessionsModal] = useState(false)
  const [showLoginHistoryModal, setShowLoginHistoryModal] = useState(false)

  // Queries
  const { data: status, refetch: refetchStatus } = trpc.twoFactor.getStatus.useQuery()

  // Mutations
  const initializeSetupMutation = trpc.twoFactor.initializeSetup.useMutation({
    onSuccess: (data) => {
      setSetupData(data)
      setShowSetup(true)
      addToast({
        type: 'success',
        title: 'Setup Initialized',
        message: 'Two-factor authentication setup has been initialized'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Initialization Failed',
        message: error.message || 'Failed to initialize two-factor authentication'
      })
    },
  })

  const enableTwoFactorMutation = trpc.twoFactor.enableTwoFactor.useMutation({
    onSuccess: () => {
      setShowSetup(false)
      setShowBackupCodes(true)
      refetchStatus()
      addToast({
        type: 'success',
        title: '2FA Enabled',
        message: 'Two-factor authentication has been enabled successfully'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Enable Failed',
        message: error.message || 'Failed to enable two-factor authentication'
      })
    },
  })

  const disableTwoFactorMutation = trpc.twoFactor.disableTwoFactor.useMutation({
    onSuccess: () => {
      setShowDisableModal(false)
      setDisableToken('')
      refetchStatus()
      addToast({
        type: 'success',
        title: '2FA Disabled',
        message: 'Two-factor authentication has been disabled'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Disable Failed',
        message: error.message || 'Failed to disable two-factor authentication'
      })
    },
  })

  const regenerateBackupCodesMutation = trpc.twoFactor.regenerateBackupCodes.useMutation({
    onSuccess: (data) => {
      setSetupData({ qrCode: '', secret: '', backupCodes: data.backupCodes })
      setShowBackupCodes(true)
      addToast({
        type: 'success',
        title: 'Backup Codes Regenerated',
        message: 'New backup codes have been generated successfully'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Regeneration Failed',
        message: error.message || 'Failed to regenerate backup codes'
      })
    },
  })

  const handleInitializeSetup = () => {
    initializeSetupMutation.mutate()
  }

  const handleEnableTwoFactor = () => {
    if (!setupData) return
    if (verificationToken.length !== 6) {
      addToast({
        type: 'error',
        title: 'Invalid Code',
        message: 'Please enter a 6-digit code'
      })
      return
    }

    enableTwoFactorMutation.mutate({
      token: verificationToken,
      secret: setupData.secret,
      backupCodes: setupData.backupCodes,
    })
  }

  const handleDisableTwoFactor = () => {
    if (disableToken.length !== 6) {
      addToast({
        type: 'error',
        title: 'Invalid Code',
        message: 'Please enter a 6-digit code'
      })
      return
    }

    disableTwoFactorMutation.mutate({ token: disableToken })
  }

  const handleRegenerateBackupCodes = () => {
    const token = prompt('Enter your 6-digit verification code:')
    if (token && token.length === 6) {
      regenerateBackupCodesMutation.mutate({ token })
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    addToast({
      type: 'success',
      title: 'Copied',
      message: 'Copied to clipboard successfully'
    })
  }

  const downloadBackupCodes = () => {
    if (!setupData) return

    const text = 'Two-Factor Authentication Backup Codes\n\n' +
      setupData.backupCodes.join('\n') +
      '\n\nKeep these codes safe. Each code can only be used once.'

    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '2fa-backup-codes.txt'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <BackButton href="/settings" label="Back to Settings" variant="minimal" />
        </div>

        <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <ShieldCheckIcon className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Security Settings
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Manage your two-factor authentication and security preferences
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {/* 2FA Status */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <KeyIcon className="h-6 w-6 text-gray-400 mr-3" />
                  <div>
                    <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                      Two-Factor Authentication
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {status?.enabled
                        ? 'Enabled - Your account is protected with 2FA'
                        : 'Not enabled - Add an extra layer of security'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {status?.enabled ? (
                    <>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        Enabled
                      </span>
                      <button
                        onClick={() => setShowDisableModal(true)}
                        className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                      >
                        Disable
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleInitializeSetup}
                      disabled={initializeSetupMutation.isPending}
                      className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {initializeSetupMutation.isPending ? 'Setting up...' : 'Enable 2FA'}
                    </button>
                  )}
                </div>
              </div>

              {status?.enabled && (
                <div className="mt-4 pl-9">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Backup codes available: {status.backupCodesCount}
                  </div>
                  <button
                    onClick={handleRegenerateBackupCodes}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    Regenerate backup codes
                  </button>
                </div>
              )}
            </div>

            {/* Password Change Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <LockClosedIcon className="h-6 w-6 text-gray-400 mr-3" />
                  <div>
                    <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                      Password
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Change your account password
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPasswordChange(true)}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                >
                  Change Password
                </button>
              </div>
            </div>

            {/* Account Security Section */}
            <div className="mb-8">
              <div className="flex items-center">
                <UserIcon className="h-6 w-6 text-gray-400 mr-3" />
                <div>
                  <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                    Account Security
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Manage your account security settings
                  </p>
                </div>
              </div>
              
              <div className="mt-4 pl-9 space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                      Session Management
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Manage your active sessions
                    </p>
                  </div>
                  <button
                    onClick={() => setShowSessionsModal(true)}
                    className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    View Sessions
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                      Login History
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      View your recent login activity
                    </p>
                  </div>
                  <button
                    onClick={() => setShowLoginHistoryModal(true)}
                    className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    View History
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Setup Modal */}
        {showSetup && setupData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Enable Two-Factor Authentication
                  </h2>
                  <button
                    onClick={() => setShowSetup(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                {/* Step 1: Scan QR Code */}
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 font-bold mr-3">
                      1
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      Scan QR Code
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 ml-11">
                    Use an authenticator app (Google Authenticator, Authy, etc.) to scan this QR code
                  </p>
                  <div className="ml-11 bg-white p-4 rounded-lg inline-block">
                    <img src={setupData.qrCode} alt="QR Code" className="w-48 h-48" />
                  </div>
                </div>

                {/* Step 2: Enter Code */}
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 font-bold mr-3">
                      2
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      Verify Setup
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 ml-11">
                    Enter the 6-digit code from your authenticator app
                  </p>
                  <div className="ml-11">
                    <input
                      type="text"
                      value={verificationToken}
                      onChange={(e) => setVerificationToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="block w-full px-4 py-3 text-2xl text-center tracking-widest border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      maxLength={6}
                    />
                  </div>
                </div>

                {/* Step 3: Save Backup Codes */}
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 font-bold mr-3">
                      3
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      Save Backup Codes
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 ml-11">
                    Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
                  </p>
                  <div className="ml-11 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                      {setupData.backupCodes.map((code, index) => (
                        <div key={index} className="text-gray-900 dark:text-gray-300">
                          {code}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex space-x-2">
                      <button
                        onClick={() => copyToClipboard(setupData.backupCodes.join('\n'))}
                        className="flex items-center px-3 py-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      >
                        <DocumentDuplicateIcon className="h-4 w-4 mr-1" />
                        Copy
                      </button>
                      <button
                        onClick={downloadBackupCodes}
                        className="flex items-center px-3 py-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowSetup(false)}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleEnableTwoFactor}
                    disabled={verificationToken.length !== 6 || enableTwoFactorMutation.isPending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {enableTwoFactorMutation.isPending ? 'Enabling...' : 'Enable 2FA'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Disable 2FA Modal */}
        {showDisableModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Disable Two-Factor Authentication
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Enter your current 6-digit verification code to disable 2FA
              </p>
              <input
                type="text"
                value={disableToken}
                onChange={(e) => setDisableToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="block w-full px-4 py-3 text-2xl text-center tracking-widest border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white mb-4"
                maxLength={6}
              />
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowDisableModal(false)
                    setDisableToken('')
                  }}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDisableTwoFactor}
                  disabled={disableToken.length !== 6 || disableTwoFactorMutation.isPending}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {disableTwoFactorMutation.isPending ? 'Disabling...' : 'Disable 2FA'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Backup Codes Modal */}
        {showBackupCodes && setupData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Your Backup Codes
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Save these codes securely. Each code can only be used once.
              </p>
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg mb-4">
                <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                  {setupData.backupCodes.map((code, index) => (
                    <div key={index} className="text-gray-900 dark:text-gray-300">
                      {code}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <div className="flex space-x-2">
                  <button
                    onClick={() => copyToClipboard(setupData.backupCodes.join('\n'))}
                    className="flex items-center px-3 py-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    <DocumentDuplicateIcon className="h-4 w-4 mr-1" />
                    Copy
                  </button>
                  <button
                    onClick={downloadBackupCodes}
                    className="flex items-center px-3 py-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    Download
                  </button>
                </div>
                <button
                  onClick={() => setShowBackupCodes(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Password Change Modal */}
        {showPasswordChange && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Change Password
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter current password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter new password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowPasswordChange(false)
                    setPasswordData({currentPassword: '', newPassword: '', confirmPassword: ''})
                  }}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (passwordData.newPassword !== passwordData.confirmPassword) {
                      addToast({
                        type: 'error',
                        title: 'Password Mismatch',
                        message: 'Passwords do not match'
                      })
                      return
                    }
                    if (passwordData.newPassword.length < 6) {
                      addToast({
                        type: 'error',
                        title: 'Invalid Password',
                        message: 'Password must be at least 6 characters'
                      })
                      return
                    }
                    // TODO: Implement password change mutation
                    addToast({
                      type: 'info',
                      title: 'Not Implemented',
                      message: 'Password change functionality will be implemented'
                    })
                    setShowPasswordChange(false)
                    setPasswordData({currentPassword: '', newPassword: '', confirmPassword: ''})
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sessions Modal */}
        {showSessionsModal && (
          <SessionsModal onClose={() => setShowSessionsModal(false)} />
        )}

        {/* Login History Modal */}
        {showLoginHistoryModal && (
          <LoginHistoryModal onClose={() => setShowLoginHistoryModal(false)} />
        )}
      </div>
    </div>
  )
}
