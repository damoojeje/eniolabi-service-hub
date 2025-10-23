'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { useTheme } from '@/contexts/ThemeContext'

interface BackButtonProps {
  href?: string
  label?: string
  variant?: 'default' | 'icon-only' | 'minimal'
  className?: string
  onClick?: () => void
}

export default function BackButton({
  href = '/dashboard',
  label = 'Back to Dashboard',
  variant = 'default',
  className = '',
  onClick
}: BackButtonProps) {
  const router = useRouter()
  const { theme } = useTheme()
  const isDarkMode = theme === 'dark'

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      router.push(href)
    }
  }

  if (variant === 'icon-only') {
    return (
      <button
        onClick={handleClick}
        className={`p-2 rounded-lg transition-colors duration-300 ${
          isDarkMode
            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        } ${className}`}
        aria-label={label}
      >
        <ArrowLeftIcon className="h-5 w-5" />
      </button>
    )
  }

  if (variant === 'minimal') {
    return (
      <button
        onClick={handleClick}
        className={`inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors duration-200 group ${className}`}
      >
        <svg
          className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform duration-200"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        {label}
      </button>
    )
  }

  // Default variant
  return (
    <button
      onClick={handleClick}
      className={`flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors ${className}`}
    >
      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      {label}
    </button>
  )
}
