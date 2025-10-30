'use client'

/**
 * Games Lobby Page
 * Main games listing with available games, active games, and stats
 */

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import {
  PlusIcon,
  PlayIcon,
  TrophyIcon,
  ClockIcon,
  UserGroupIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'
import { api } from '@/lib/trpc'
import { useNotifications } from '@/contexts/NotificationContext'
import BackButton from '@/components/navigation/BackButton'
import { GameType, GameStatus } from '@prisma/client'

export default function GamesLobbyPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { addToast } = useNotifications()
  const [selectedTab, setSelectedTab] = useState<'available' | 'my-games'>('available')

  // Check authentication
  useEffect(() => {
    if (status === 'loading') return

    if (status === 'unauthenticated' || !session) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'You must be logged in to access games'
      })
      router.push('/auth/signin')
      return
    }
  }, [session, status, router, addToast])

  // Fetch available games
  const { data: availableGames, isLoading: isLoadingAvailable, refetch: refetchAvailable } = api.games.getGames.useQuery(
    { status: GameStatus.WAITING, limit: 20 },
    { enabled: status === 'authenticated' && selectedTab === 'available' }
  )

  // Fetch user's games
  const { data: myGames, isLoading: isLoadingMyGames, refetch: refetchMyGames } = api.games.getMyGames.useQuery(
    { limit: 20 },
    { enabled: status === 'authenticated' && selectedTab === 'my-games' }
  )

  // Fetch user stats
  const { data: stats, isLoading: isLoadingStats } = api.games.getStats.useQuery(
    undefined,
    { enabled: status === 'authenticated' }
  )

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

  const handleRefresh = () => {
    if (selectedTab === 'available') {
      refetchAvailable()
    } else {
      refetchMyGames()
    }
  }

  const handleJoinGame = (gameId: string) => {
    router.push(`/games/${gameId}`)
  }

  const getGameTypeIcon = (type: GameType) => {
    return type === GameType.DRAUGHTS ? '♟️' : '🎲'
  }

  const getGameTypeName = (type: GameType) => {
    return type === GameType.DRAUGHTS ? 'Draughts' : 'Ludo'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <BackButton href="/dashboard" label="Back to Dashboard" />

          <div className="flex items-center justify-between mt-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Games Lobby</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Join a game or create your own
              </p>
            </div>
            <Link
              href="/games/new"
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
            >
              <PlusIcon className="w-5 h-5 mr-2" />
              New Game
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Games</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {isLoadingStats ? '...' : stats?.totalGames || 0}
                </p>
              </div>
              <PlayIcon className="w-10 h-10 text-blue-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Games Won</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                  {isLoadingStats ? '...' : stats?.gamesWon || 0}
                </p>
              </div>
              <TrophyIcon className="w-10 h-10 text-green-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Win Rate</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                  {isLoadingStats ? '...' : `${stats?.winRate || 0}%`}
                </p>
              </div>
              <TrophyIcon className="w-10 h-10 text-purple-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Progress</p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {isLoadingStats ? '...' : stats?.gamesInProgress || 0}
                </p>
              </div>
              <ClockIcon className="w-10 h-10 text-amber-500" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex px-6">
              <button
                onClick={() => setSelectedTab('available')}
                className={`py-4 px-6 font-medium transition-colors duration-200 border-b-2 ${
                  selectedTab === 'available'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <UserGroupIcon className="w-5 h-5 inline-block mr-2" />
                Available Games
              </button>
              <button
                onClick={() => setSelectedTab('my-games')}
                className={`py-4 px-6 font-medium transition-colors duration-200 border-b-2 ${
                  selectedTab === 'my-games'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <PlayIcon className="w-5 h-5 inline-block mr-2" />
                My Games
              </button>
              <button
                onClick={handleRefresh}
                className="ml-auto py-4 px-4 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
                title="Refresh"
              >
                <ArrowPathIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Games List */}
          <div className="p-6">
            {selectedTab === 'available' ? (
              <>
                {isLoadingAvailable ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : availableGames && availableGames.games.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availableGames.games.map((game) => (
                      <div
                        key={game.id}
                        className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors duration-200 cursor-pointer"
                        onClick={() => handleJoinGame(game.id)}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl">{getGameTypeIcon(game.type)}</span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(game.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          {getGameTypeName(game.type)}
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <UserGroupIcon className="w-4 h-4 mr-1" />
                          <span>{game.players.length} / {game.type === GameType.DRAUGHTS ? 2 : 4} players</span>
                        </div>
                        <div className="mt-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleJoinGame(game.id)
                            }}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                          >
                            Join Game
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No available games</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Be the first to create a new game!
                    </p>
                    <div className="mt-6">
                      <Link
                        href="/games/new"
                        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                      >
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Create Game
                      </Link>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {isLoadingMyGames ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : myGames && myGames.games.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myGames.games.map((game) => (
                      <div
                        key={game.id}
                        className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors duration-200 cursor-pointer"
                        onClick={() => router.push(`/games/${game.id}`)}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl">{getGameTypeIcon(game.type)}</span>
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                            game.status === GameStatus.IN_PROGRESS
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                              : game.status === GameStatus.COMPLETED
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          }`}>
                            {game.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          {getGameTypeName(game.type)}
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <UserGroupIcon className="w-4 h-4 mr-1" />
                          <span>{game.players.length} players</span>
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {game.status === GameStatus.IN_PROGRESS && 'Your turn' && game.currentTurn === session?.user?.id && (
                            <span className="text-green-600 dark:text-green-400 font-medium">Your turn!</span>
                          )}
                          {game.completedAt && (
                            <span>Completed {new Date(game.completedAt).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <PlayIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No games yet</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Create or join a game to get started!
                    </p>
                    <div className="mt-6">
                      <Link
                        href="/games/new"
                        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                      >
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Create Game
                      </Link>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
