'use client'

import React from 'react'
import { UserPlusIcon } from '@heroicons/react/24/outline'
import AppleClock from '@/components/ui/AppleClock'
import { useTheme } from '@/contexts/ThemeContext'

interface RequestAccessBannerProps {
  onRequestAccess: () => void
  onSignIn: () => void
}

export default function RequestAccessBanner({ onRequestAccess, onSignIn }: RequestAccessBannerProps) {
  const { theme, toggleTheme } = useTheme()
  const isDarkMode = theme === 'dark'

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
      isDarkMode
        ? 'bg-gray-900 text-white'
        : 'bg-white text-gray-900'
    }`}>
      {/* Subtle background gradients - matching signin page */}
      <div className="absolute inset-0">
        <div className={`absolute top-0 left-0 w-96 h-96 rounded-full blur-3xl transition-colors duration-300 ${
          isDarkMode
            ? 'bg-blue-900/40'
            : 'bg-blue-100/40'
        }`}></div>
        <div className={`absolute bottom-0 right-0 w-96 h-96 rounded-full blur-3xl transition-colors duration-300 ${
          isDarkMode
            ? 'bg-green-900/40'
            : 'bg-green-100/40'
        }`}></div>
      </div>

      {/* Top Navigation - Clock on left, Theme toggle on right */}
      <div className="absolute top-6 left-0 right-0 z-50">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center">
            {/* Clock - Top Left */}
            <AppleClock className={`transition-colors duration-300 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`} />

            {/* Theme Toggle - Top Right */}
            <button
              onClick={toggleTheme}
              className={`p-3 rounded-2xl transition-all duration-300 hover:scale-110 hover:shadow-lg cursor-pointer ${
                isDarkMode
                  ? 'bg-gray-800/80 hover:bg-gray-700/80 text-gray-200 border border-gray-600/50'
                  : 'bg-white/80 hover:bg-gray-50/80 text-gray-700 border border-gray-200/50'
              } backdrop-blur-sm`}
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - Centered */}
      <div className="h-screen flex flex-col items-center justify-center px-6 pb-20 relative z-10">
        <div className="max-w-2xl mx-auto w-full">
          <div className="flex flex-col items-center animate-fade-in">

            {/* Title */}
            <div className="text-center mb-8 animate-slide-down">
              <h1 className={`text-5xl font-bold mb-3 animate-fade-in-delay-1 transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Eniolabi Service Hub
              </h1>
              <p className={`text-lg mb-6 animate-fade-in-delay-2 transition-colors duration-300 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Monitor, manage, and maintain your infrastructure
              </p>

              {/* Feature Highlights - matching signin page style */}
              <div className="flex flex-wrap justify-center gap-4 mb-8 animate-fade-in-delay-3">
                <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md ${
                  isDarkMode
                    ? 'bg-green-900/20 border-green-700 hover:bg-green-800/30 hover:border-green-600'
                    : 'bg-green-50 border-green-200 hover:bg-green-100 hover:border-green-300'
                }`}>
                  <span className="text-green-600 text-lg">✓</span>
                  <span className={`font-medium text-sm transition-colors duration-300 ${
                    isDarkMode ? 'text-green-300' : 'text-green-800'
                  }`}>Real-time monitoring</span>
                </div>
                <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md ${
                  isDarkMode
                    ? 'bg-blue-900/20 border-blue-700 hover:bg-blue-800/30 hover:border-blue-600'
                    : 'bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-300'
                }`}>
                  <span className="text-blue-600 text-lg">🛡️</span>
                  <span className={`font-medium text-sm transition-colors duration-300 ${
                    isDarkMode ? 'text-blue-300' : 'text-blue-800'
                  }`}>Secure platform</span>
                </div>
                <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md ${
                  isDarkMode
                    ? 'bg-purple-900/20 border-purple-700 hover:bg-purple-800/30 hover:border-purple-600'
                    : 'bg-purple-50 border-purple-200 hover:bg-purple-100 hover:border-purple-300'
                }`}>
                  <span className="text-purple-600 text-lg">🤝</span>
                  <span className={`font-medium text-sm transition-colors duration-300 ${
                    isDarkMode ? 'text-purple-300' : 'text-purple-800'
                  }`}>Team collaboration</span>
                </div>
              </div>
            </div>

            {/* Action Buttons - Side by Side */}
            <div className="flex gap-4 justify-center mb-8 animate-slide-up">
              <button
                onClick={onRequestAccess}
                className="group inline-flex items-center gap-2 px-8 py-3 bg-[#007AFF] hover:bg-[#0056CC] text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <UserPlusIcon className="h-5 w-5 group-hover:scale-110 transition-transform" />
                Request Access
              </button>

              <button
                onClick={onSignIn}
                className={`inline-flex items-center px-8 py-3 font-semibold rounded-lg border transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 ${
                  isDarkMode
                    ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700'
                    : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50'
                }`}
              >
                Sign In
              </button>
            </div>

            {/* Footer */}
            <div className={`text-center text-xs transition-colors duration-300 animate-fade-in ${
              isDarkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <p>
                Designed by Damilare Eniolabi{' '}
                <a
                  href="https://github.com/damoojeje"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  @damoojeje
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
