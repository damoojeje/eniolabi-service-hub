/**
 * LudoDice Component
 * Renders an animated dice for Ludo game
 */

import React, { useState, useEffect } from 'react'

interface LudoDiceProps {
  value: number | null
  isRolling?: boolean
  onRoll?: () => void
  disabled?: boolean
  className?: string
}

const DICE_DOTS: Record<number, number[][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
}

export function LudoDice({ value, isRolling = false, onRoll, disabled = false, className = '' }: LudoDiceProps) {
  const [displayValue, setDisplayValue] = useState(value || 1)

  // Animate rolling
  useEffect(() => {
    if (isRolling) {
      const interval = setInterval(() => {
        setDisplayValue(Math.floor(Math.random() * 6) + 1)
      }, 100)

      return () => clearInterval(interval)
    } else if (value) {
      setDisplayValue(value)
    }
  }, [isRolling, value])

  const dots = DICE_DOTS[displayValue] || DICE_DOTS[1]

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      {/* Dice */}
      <button
        onClick={onRoll}
        disabled={disabled || isRolling}
        className={`
          relative
          w-20 h-20
          bg-white dark:bg-gray-800
          border-4 border-gray-300 dark:border-gray-600
          rounded-xl
          shadow-lg
          transition-all
          duration-300
          ${isRolling ? 'animate-bounce scale-110' : ''}
          ${!disabled && !isRolling ? 'hover:scale-105 hover:shadow-xl cursor-pointer active:scale-95' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        aria-label={`Dice showing ${displayValue}`}
      >
        {/* Dice face */}
        <div className="absolute inset-0 p-3">
          <div className="w-full h-full grid grid-cols-3 grid-rows-3 gap-1">
            {Array.from({ length: 9 }, (_, i) => {
              const row = Math.floor(i / 3)
              const col = i % 3
              const hasDot = dots.some(([r, c]) => r === row && c === col)

              return (
                <div key={i} className="flex items-center justify-center">
                  {hasDot && (
                    <div
                      className={`
                        w-2.5 h-2.5
                        bg-gray-800 dark:bg-white
                        rounded-full
                        ${isRolling ? 'animate-pulse' : ''}
                      `}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* 3D effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-xl pointer-events-none" />
      </button>

      {/* Roll button / status */}
      {onRoll && (
        <div className="text-center">
          {isRolling ? (
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 animate-pulse">
              Rolling...
            </p>
          ) : disabled ? (
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Wait for your turn
            </p>
          ) : (
            <button
              onClick={onRoll}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 text-sm"
            >
              Roll Dice
            </button>
          )}
        </div>
      )}

      {/* Display value */}
      {value !== null && !isRolling && (
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You rolled: <span className="font-bold text-lg text-gray-900 dark:text-white">{value}</span>
          </p>
        </div>
      )}
    </div>
  )
}

/**
 * Compact dice display (for showing in player info)
 */
interface CompactDiceProps {
  value: number
  className?: string
}

export function CompactDice({ value, className = '' }: CompactDiceProps) {
  const dots = DICE_DOTS[value] || DICE_DOTS[1]

  return (
    <div
      className={`
        inline-flex
        w-8 h-8
        bg-white dark:bg-gray-800
        border-2 border-gray-300 dark:border-gray-600
        rounded
        shadow-sm
        ${className}
      `}
    >
      <div className="w-full h-full p-1">
        <div className="w-full h-full grid grid-cols-3 grid-rows-3 gap-0.5">
          {Array.from({ length: 9 }, (_, i) => {
            const row = Math.floor(i / 3)
            const col = i % 3
            const hasDot = dots.some(([r, c]) => r === row && c === col)

            return (
              <div key={i} className="flex items-center justify-center">
                {hasDot && (
                  <div className="w-1 h-1 bg-gray-800 dark:bg-white rounded-full" />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
