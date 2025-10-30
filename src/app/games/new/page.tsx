'use client'

/**
 * Create New Game Page
 * Form to create a new game with type selection
 */

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { GameType } from '@prisma/client'
import {
  PlayIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline'
import { api } from '@/lib/trpc'
import { useNotifications } from '@/contexts/NotificationContext'
import BackButton from '@/components/navigation/BackButton'

export default function NewGamePage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { addToast } = useNotifications()
  const [selectedType, setSelectedType] = useState<GameType>(GameType.DRAUGHTS)

  // Check authentication
  useEffect(() => {
    if (status === 'loading') return

    if (status === 'unauthenticated' || !session) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'You must be logged in to create games'
      })
      router.push('/auth/signin')
      return
    }
  }, [session, status, router, addToast])

  const createGameMutation = api.games.createGame.useMutation({
    onSuccess: (game) => {
      addToast({
        type: 'success',
        title: 'Success',
        message: 'Game created successfully!'
      })
      router.push(`/games/${game.id}`)
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to create game'
      })
    }
  })

  // Show loading while checking authentication
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // Don't render if not authenticated
  if (status === 'unauthenticated' || !session) {
    return null
  }

  const handleCreateGame = () => {
    createGameMutation.mutate({
      type: selectedType,
      settings: {}
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <BackButton href="/games" label="Back to Lobby" />

          <div className="mt-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create New Game</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Select a game type and start playing
            </p>
          </div>
        </div>

        {/* Game Type Selection */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Choose Game Type
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {/* Draughts Option */}
              <button
                onClick={() => setSelectedType(GameType.DRAUGHTS)}
                className={`p-6 rounded-lg border-2 transition-all duration-200 ${
                  selectedType === GameType.DRAUGHTS
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="text-center">
                  <div className="text-5xl mb-3">♟️</div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Draughts
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Classic board game for 2 players
                  </p>
                  <div className="mt-4 text-xs text-gray-500 dark:text-gray-500">
                    <div className="flex items-center justify-center gap-4">
                      <span>2 Players</span>
                      <span>•</span>
                      <span>15-30 min</span>
                    </div>
                  </div>
                </div>
              </button>

              {/* Ludo Option */}
              <button
                onClick={() => setSelectedType(GameType.LUDO)}
                className={`p-6 rounded-lg border-2 transition-all duration-200 ${
                  selectedType === GameType.LUDO
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="text-center">
                  <div className="text-5xl mb-3">🎲</div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Ludo
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Fun dice game for 2-4 players
                  </p>
                  <div className="mt-4 text-xs text-gray-500 dark:text-gray-500">
                    <div className="flex items-center justify-center gap-4">
                      <span>2-4 Players</span>
                      <span>•</span>
                      <span>20-40 min</span>
                    </div>
                  </div>
                </div>
              </button>
            </div>

            {/* Game Rules/Info */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 mb-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                {selectedType === GameType.DRAUGHTS ? 'Draughts Rules' : 'Ludo Rules'}
              </h3>
              {selectedType === GameType.DRAUGHTS ? (
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                  <li>• Move pieces diagonally forward</li>
                  <li>• Jump over opponent's pieces to capture them</li>
                  <li>• Reach the opposite end to crown your piece</li>
                  <li>• Crowned pieces can move backward</li>
                  <li>• Win by capturing all opponent's pieces</li>
                </ul>
              ) : (
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                  <li>• Roll the dice to move your pieces</li>
                  <li>• Roll a 6 to bring a piece into play</li>
                  <li>• Race all pieces to the finish</li>
                  <li>• Land on opponent's pieces to send them back</li>
                  <li>• First to get all pieces home wins</li>
                </ul>
              )}
            </div>

            {/* Create Game Button */}
            <button
              onClick={handleCreateGame}
              disabled={createGameMutation.isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {createGameMutation.isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Creating Game...
                </>
              ) : (
                <>
                  <PlayIcon className="w-5 h-5 mr-2" />
                  Create Game
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
