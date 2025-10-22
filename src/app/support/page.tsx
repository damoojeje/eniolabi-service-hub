'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useTheme } from '@/contexts/ThemeContext'
import { trpc } from '@/lib/trpc/client'

export default function Support() {
  const { theme, toggleTheme } = useTheme()
  const isDarkMode = theme === 'dark'
  const [activeTab, setActiveTab] = useState('general')

  // Form state
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    email: ''
  })
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [formError, setFormError] = useState('')

  // Removed force light mode - let users use their preferred theme

  const supportTabs = [
    { id: 'general', label: 'General Help', icon: '❓' },
    { id: 'troubleshooting', label: 'Troubleshooting', icon: '🔧' },
    { id: 'faq', label: 'FAQ', icon: '📋' },
    { id: 'contact', label: 'Contact', icon: '📧' }
  ]

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 relative overflow-hidden">
      {/* Subtle background gradients */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-100/40 dark:from-blue-900/20 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-green-100/40 dark:from-green-900/20 to-transparent rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md relative z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-lg font-semibold text-gray-900 dark:text-white">
              ← Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-6 pb-20 relative z-20">
        <div className="text-center mb-12">
          <h1 className={`text-4xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Support Center
          </h1>
          <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Get help with Eniolabi Service Hub
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {supportTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? isDarkMode
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-600 text-white'
                  : isDarkMode
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className={`max-w-4xl mx-auto relative z-30 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          
          {/* General Help Tab */}
          {activeTab === 'general' && (
            <div className="space-y-8">
              <section>
                <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Getting Started
                </h2>
                <div className="space-y-4">
                  <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      🚀 First Time Setup
                    </h3>
                    <ol className="list-decimal pl-6 space-y-2">
                      <li>Contact your system administrator for initial login credentials</li>
                      <li>Change your password immediately after first login</li>
                      <li>Configure your service endpoints in the admin panel</li>
                      <li>Set up email notifications for alerts</li>
                    </ol>
                  </div>

                  <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      👥 User Roles
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="text-2xl mb-2">👑</div>
                        <h4 className="font-medium">Admin</h4>
                        <p className="text-sm">Full system access</p>
                      </div>
                      <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <div className="text-2xl mb-2">⚡</div>
                        <h4 className="font-medium">Power User</h4>
                        <p className="text-sm">Limited management</p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="text-2xl mb-2">👤</div>
                        <h4 className="font-medium">Guest</h4>
                        <p className="text-sm">Read-only access</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* Troubleshooting Tab */}
          {activeTab === 'troubleshooting' && (
            <div className="space-y-8">
              <section>
                <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Common Issues & Solutions
                </h2>
                <div className="space-y-4">
                  <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      🔴 Service Shows Offline
                    </h3>
                    <ul className="list-disc pl-6 space-y-2">
                      <li>Check if the service is running on your infrastructure</li>
                      <li>Verify the health endpoint URL is correct</li>
                      <li>Check firewall and network connectivity</li>
                      <li>Review service logs for errors</li>
                    </ul>
                  </div>

                  <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      🔐 Authentication Issues
                    </h3>
                    <ul className="list-disc pl-6 space-y-2">
                      <li>Ensure your account is active and not locked</li>
                      <li>Check if your password has expired</li>
                      <li>Clear browser cookies and cache</li>
                      <li>Contact admin if account is disabled</li>
                    </ul>
                  </div>

                  <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      📧 Email Notifications Not Working
                    </h3>
                    <ul className="list-disc pl-6 space-y-2">
                      <li>Verify SMTP settings in admin panel</li>
                      <li>Check spam/junk folders</li>
                      <li>Ensure email server is accessible</li>
                      <li>Test email configuration</li>
                    </ul>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* FAQ Tab */}
          {activeTab === 'faq' && (
            <div className="space-y-6">
              <h2 className={`text-2xl font-semibold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Frequently Asked Questions
              </h2>

              <div className="space-y-4">
                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    How do I add a new service to monitor?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">Admins can add new services through the admin panel. Here's how:</p>
                    <ol className="list-decimal pl-5 space-y-1">
                      <li>Navigate to the Dashboard</li>
                      <li>Click "Services" in the main navigation</li>
                      <li>Click "Add New Service" button</li>
                      <li>Fill in the required information (name, URL, health endpoint, category)</li>
                      <li>Click "Save" to start monitoring</li>
                    </ol>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">The health endpoint should return a 200 status code when the service is healthy.</p>
                  </div>
                </details>

                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    How do notification preferences work?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">You can customize how and when you receive notifications:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Email Notifications:</strong> Toggle on/off for different event types (service down, service recovered, critical alerts)</li>
                      <li><strong>In-App Notifications:</strong> Real-time notifications in the notification dropdown</li>
                      <li><strong>Priority Filtering:</strong> Choose which priority levels trigger notifications (low, medium, high, critical)</li>
                      <li><strong>Quiet Hours:</strong> Set time periods when notifications are muted</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Access settings at: Notifications → Notification Settings</p>
                  </div>
                </details>

                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    What email addresses are used for notifications?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">The system uses professional @eniolabi.com email addresses:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>admin@eniolabi.com</strong> - Administrative notifications and system alerts</li>
                      <li><strong>support@eniolabi.com</strong> - User support requests and responses</li>
                      <li><strong>request@eniolabi.com</strong> - Service requests and inquiries</li>
                      <li><strong>eniolabi@eniolabi.com</strong> - General contact and communications</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">All emails are sent via Gmail SMTP with Cloudflare Email Routing for incoming messages.</p>
                  </div>
                </details>

                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Can I customize the monitoring intervals?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">Yes, each service can have custom monitoring intervals configured in the admin panel.</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Default Interval:</strong> 30 seconds (recommended for most services)</li>
                      <li><strong>Minimum Interval:</strong> 10 seconds (for critical services needing real-time monitoring)</li>
                      <li><strong>Maximum Interval:</strong> 5 minutes (for low-priority or stable services)</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Lower intervals provide more real-time updates but increase system load and network traffic.</p>
                  </div>
                </details>

                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    How secure is the platform?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">Eniolabi Service Hub implements enterprise-grade security:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Authentication:</strong> JWT-based authentication with secure session management</li>
                      <li><strong>Authorization:</strong> Role-based access control (Admin, Power User, Guest)</li>
                      <li><strong>Encryption:</strong> All communications encrypted with TLS/SSL</li>
                      <li><strong>Password Security:</strong> Bcrypt hashing with salt rounds</li>
                      <li><strong>Two-Factor Authentication:</strong> Optional 2FA for enhanced security</li>
                      <li><strong>Session Management:</strong> Redis-based session storage with automatic expiration</li>
                      <li><strong>Audit Logs:</strong> Comprehensive logging of all system actions</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">All data is stored securely with proper access controls and regular security audits.</p>
                  </div>
                </details>

                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    What happens if a service goes down?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">When a service goes offline, the system takes immediate action:</p>
                    <ol className="list-decimal pl-5 space-y-1">
                      <li><strong>Real-Time Status Update:</strong> Service status changes to "OFFLINE" immediately in the dashboard</li>
                      <li><strong>Email Notifications:</strong> Configured recipients receive instant email alerts</li>
                      <li><strong>Incident Logging:</strong> Downtime is logged with timestamp and details</li>
                      <li><strong>Continuous Monitoring:</strong> System continues checking for recovery</li>
                      <li><strong>Recovery Notification:</strong> When service comes back online, recovery notifications are sent</li>
                      <li><strong>Analytics Tracking:</strong> Uptime statistics and incident history are updated</li>
                    </ol>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">View detailed incident history and uptime statistics in the Notifications → Advanced section.</p>
                  </div>
                </details>

                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    How do I manage my profile and settings?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">Access your profile and settings through the settings menu:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Profile Settings:</strong> Update name, email, and avatar</li>
                      <li><strong>Security Settings:</strong> Change password, enable 2FA, manage sessions</li>
                      <li><strong>Notification Preferences:</strong> Configure email and in-app notifications</li>
                      <li><strong>Appearance:</strong> Toggle dark mode, customize dashboard layout</li>
                      <li><strong>API Keys:</strong> Generate and manage API keys for external integrations</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Click your avatar in the top-right corner to access the settings menu.</p>
                  </div>
                </details>

                <details className={`group ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} rounded-lg`}>
                  <summary className={`flex cursor-pointer items-center justify-between p-4 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Can I export service data and reports?
                    <span className="ml-2 transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2">Yes, the platform supports data export in multiple formats:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>CSV Export:</strong> Service status, uptime data, and incident logs</li>
                      <li><strong>PDF Reports:</strong> Comprehensive monthly/weekly service health reports</li>
                      <li><strong>JSON Export:</strong> Raw data for custom integrations and analysis</li>
                      <li><strong>API Access:</strong> RESTful API for programmatic data access</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Export options are available in the Admin panel and individual service pages.</p>
                  </div>
                </details>
              </div>
            </div>
          )}

          {/* Contact Tab */}
          {activeTab === 'contact' && (
            <div className="space-y-8">
              <section>
                <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Get in Touch
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-medium mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      📧 Contact Information
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">👨‍💻</span>
                        <div>
                          <p className="font-medium">Developer</p>
                          <p className="text-sm">Damilare Eniolabi</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">📧</span>
                        <div>
                          <p className="font-medium">Email</p>
                          <p className="text-sm">support@eniolabi.com</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">🐙</span>
                        <div>
                          <p className="font-medium">GitHub</p>
                          <a
                            href="https://github.com/damoojeje"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            @damoojeje
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-medium mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      🚨 Emergency Support
                    </h3>
                    <div className="space-y-3">
                      <p className="text-sm">For critical system issues or security concerns:</p>
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                          Emergency: --- --- ----
                        </p>
                        <p className="text-xs text-yellow-600 dark:text-yellow-300">
                          Dedicated support line coming soon
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  📋 Support Request Form
                </h2>
                <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>

                  {/* Success Message */}
                  {formStatus === 'success' && (
                    <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <span className="text-green-600 dark:text-green-400 text-xl">✓</span>
                        <div>
                          <p className="font-medium text-green-800 dark:text-green-200">Support request sent successfully!</p>
                          <p className="text-sm text-green-600 dark:text-green-300">We'll get back to you as soon as possible.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Error Message */}
                  {formStatus === 'error' && (
                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <span className="text-red-600 dark:text-red-400 text-xl">✕</span>
                        <div>
                          <p className="font-medium text-red-800 dark:text-red-200">Failed to send support request</p>
                          <p className="text-sm text-red-600 dark:text-red-300">{formError || 'Please try again later.'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <form className="space-y-4" onSubmit={async (e) => {
                    e.preventDefault()

                    // Validate form
                    if (!formData.email || !formData.subject || !formData.message) {
                      setFormStatus('error')
                      setFormError('Please fill in all fields.')
                      return
                    }

                    setFormStatus('submitting')
                    setFormError('')

                    try {
                      // Send email via fetch to API route
                      const response = await fetch('/api/support-request', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(formData),
                      })

                      if (!response.ok) {
                        throw new Error('Failed to send support request')
                      }

                      setFormStatus('success')
                      // Reset form
                      setFormData({ subject: '', message: '', email: '' })
                    } catch (error) {
                      setFormStatus('error')
                      setFormError(error instanceof Error ? error.message : 'Unknown error occurred')
                    }
                  }}>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Your Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isDarkMode
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="your.email@example.com"
                        disabled={formStatus === 'submitting'}
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isDarkMode
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Brief description of your issue"
                        disabled={formStatus === 'submitting'}
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Message <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isDarkMode
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Detailed description of your issue or question"
                        disabled={formStatus === 'submitting'}
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      className={`px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2`}
                    >
                      {formStatus === 'submitting' ? (
                        <>
                          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Sending...</span>
                        </>
                      ) : (
                        <span>Send Support Request</span>
                      )}
                    </button>
                  </form>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
