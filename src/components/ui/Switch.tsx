'use client'

import { Switch as HeadlessSwitch } from '@headlessui/react'

interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
  description?: string
}

export function Switch({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  description
}: SwitchProps) {
  return (
    <HeadlessSwitch.Group>
      <div className="flex items-center">
        <HeadlessSwitch
          checked={checked}
          onChange={onCheckedChange}
          disabled={disabled}
          className={`${
            checked ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
          } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <span
            className={`${
              checked ? 'translate-x-6' : 'translate-x-1'
            } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
          />
        </HeadlessSwitch>

        {(label || description) && (
          <div className="ml-3">
            {label && (
              <HeadlessSwitch.Label className="text-sm font-medium text-gray-900 dark:text-white">
                {label}
              </HeadlessSwitch.Label>
            )}
            {description && (
              <HeadlessSwitch.Description className="text-sm text-gray-500 dark:text-gray-400">
                {description}
              </HeadlessSwitch.Description>
            )}
          </div>
        )}
      </div>
    </HeadlessSwitch.Group>
  )
}
