/**
 * NotificationSettings Component
 * Comprehensive notification preferences and rules management
 */

import React, { Fragment, useState } from 'react'
import { Dialog, Transition, Switch } from '@headlessui/react'
import {
  BellIcon,
  CogIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  PlayIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { useNotifications, useNotificationRules } from '../hooks/useNotifications'
import { type NotificationSettingsProps } from '../types/notification.types'

export function NotificationSettings({
  preferences,
  rules,
  onUpdatePreferences,
  onCreateRule,
  onUpdateRule,
  onDeleteRule,
  onTestRule
}: NotificationSettingsProps) {
  const [activeTab, setActiveTab] = useState<'preferences' | 'rules'>('preferences')

  const tabs = [
    { id: 'preferences' as const, name: 'Preferences', icon: BellIcon },
    { id: 'rules' as const, name: 'Rules', icon: CogIcon }
  ]

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <Icon className="h-5 w-5 mr-2" />
                {tab.name}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'preferences' && (
        <NotificationPreferences 
          preferences={preferences}
          onUpdate={onUpdatePreferences}
        />
      )}

      {activeTab === 'rules' && (
        <NotificationRules
          rules={rules}
          onCreate={onCreateRule}
          onUpdate={onUpdateRule}
          onDelete={onDeleteRule}
          onTest={onTestRule}
        />
      )}
    </div>
  )
}

function NotificationPreferences({
  preferences,
  onUpdate
}: {
  preferences: any
  onUpdate: (prefs: any) => void
}) {
  // The backend now uses a simplified schema with direct boolean fields
  const handleToggle = (field: string, value: boolean) => {
    onUpdate({
      [field]: value
    })
  }

  const settingsFields = [
    { id: 'emailEnabled', label: 'Email Notifications', description: 'Enable or disable all email notifications' },
    { id: 'statusChanges', label: 'Service Status Changes', description: 'Get notified when services go up or down' },
    { id: 'onlineToOffline', label: 'Services Coming Online', description: 'Notify when a service becomes available' },
    { id: 'offlineToOnline', label: 'Services Going Offline', description: 'Notify when a service goes down' },
    { id: 'errorAlerts', label: 'Error Alerts', description: 'Get notified about critical errors' },
    { id: 'warningAlerts', label: 'Warning Alerts', description: 'Get notified about slow responses and warnings' },
    { id: 'systemAlerts', label: 'System Alerts', description: 'Get notified about system events and updates' }
  ]

  return (
    <div className="space-y-8">
      {/* Simplified Notification Settings */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Notification Preferences
        </h3>

        <div className="space-y-4">
          {settingsFields.map((field) => (
            <div key={field.id} className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  {field.label}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {field.description}
                </p>
              </div>

              <Switch
                checked={preferences?.[field.id] || false}
                onChange={(enabled) => handleToggle(field.id, enabled)}
                className={`${
                  preferences?.[field.id] ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
              >
                <span
                  className={`${
                    preferences?.[field.id] ? 'translate-x-6' : 'translate-x-1'
                  } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                />
              </Switch>
            </div>
          ))}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <span className="text-blue-600 dark:text-blue-400 text-lg">ℹ️</span>
          </div>
          <div className="ml-3">
            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-400">
              About Notification Settings
            </h4>
            <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
              <p>These settings control notification preferences for all users. Changes take effect immediately.</p>
              <p className="mt-2">Note: Advanced features like SMS, Webhooks, Slack, Quiet Hours, and Email Digests are available through notification rules.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function NotificationRules({ 
  rules, 
  onCreate, 
  onUpdate, 
  onDelete, 
  onTest 
}: {
  rules: any[]
  onCreate: (rule: any) => void
  onUpdate: (rule: any) => void
  onDelete: (id: string) => void
  onTest: (id: string) => void
}) {
  const [isCreating, setIsCreating] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Notification Rules
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Define custom rules for automated notifications
          </p>
        </div>
        
        <button
          onClick={() => setIsCreating(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          New Rule
        </button>
      </div>

      {rules.length === 0 ? (
        <div className="text-center py-12 border border-gray-200 dark:border-gray-700 rounded-lg">
          <CogIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
          <h3 className="mt-4 text-sm font-medium text-gray-900 dark:text-white">
            No notification rules
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create rules to automate notification delivery and management.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rules.map((rule) => (
            <div key={rule.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    {rule.name}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {rule.description}
                  </p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={rule.isActive}
                    onChange={(enabled) => onUpdate({ ...rule, isActive: enabled })}
                    className={`${
                      rule.isActive ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                    } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2`}
                  >
                    <span
                      className={`${
                        rule.isActive ? 'translate-x-6' : 'translate-x-1'
                      } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                    />
                  </Switch>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-xs text-gray-500 dark:text-gray-400 mb-3">
                <div>
                  <span className="font-medium">Types:</span> {rule.conditions.types.join(', ')}
                </div>
                <div>
                  <span className="font-medium">Priorities:</span> {rule.conditions.priorities.join(', ')}
                </div>
                <div>
                  <span className="font-medium">Channels:</span> {rule.actions.channels.join(', ')}
                </div>
                <div>
                  <span className="font-medium">Cooldown:</span> {rule.cooldown} minutes
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => onTest(rule.id)}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/50 hover:bg-green-200 dark:hover:bg-green-900"
                >
                  <PlayIcon className="h-3 w-3 mr-1" />
                  Test
                </button>
                
                <button
                  onClick={() => {/* TODO: Edit rule */}}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/50 hover:bg-blue-200 dark:hover:bg-blue-900"
                >
                  <PencilIcon className="h-3 w-3 mr-1" />
                  Edit
                </button>
                
                <button
                  onClick={() => onDelete(rule.id)}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900"
                >
                  <TrashIcon className="h-3 w-3 mr-1" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}