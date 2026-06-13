'use client'

/**
 * Individual Game Page
 * Play a specific game with real-time updates
 */

import React, { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { GameType, GameStatus, GamePlayerStatus } from '@/types/games'
import {
  ArrowLeftIcon,
  UserIcon,
  TrophyIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon,
} from '@heroicons/react/24/outline'
import { api } from '@/lib/trpc'
import { useNotifications } from '@/contexts/NotificationContext'
import BackButton from '@/components/navigation/BackButton'
import { DraughtsBoard } from '@/features/games/components/DraughtsBoard'
import { LudoBoard } from '@/features/games/components/LudoBoard'
import { useFullscreen } from '@/hooks/useFullscreen'
import type { Move as DraughtsMove, BoardState as DraughtsBoardState } from '@/features/games/engines/draughts'
import type { LudoBoardState, LudoPlayerColor } from '@/features/games/engines/ludo'

export default function GamePage() {
  const router = useRouter()
  const params = useParams()
  const gameId = params?.id as string
  const { data: session, status } = useSession()
  const { addToast } = useNotifications()

  // Fullscreen support
  const gameBoardRef = useRef<HTMLDivElement>(null)
  const { isFullscreen, isSupported, toggleFullscreen } = useFullscreen(gameBoardRef)

  // Check authentication
  useEffect(() => {
    if (status === 'loading') return

    if (status === 'unauthenticated' || !session) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'You must be logged in to view games'
      })
      router.push('/auth/signin')
      return
    }
  }, [session, status, router, addToast])

  // Fetch game data
  const { data: game, isLoading, refetch } = api.games.getGame.useQuery(
    { id: gameId },
    {
      enabled: status === 'authenticated' && !!gameId,
      refetchInterval: 5000, // Refresh every 5 seconds for near real-time updates
    }
  )

  // Join game mutation
  const joinGameMutation = api.games.joinGame.useMutation({
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Success',
        message: 'You have joined the game!'
      })
      refetch()
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to join game'
      })
    }
  })

  // Leave game mutation
  const leaveGameMutation = api.games.leaveGame.useMutation({
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Success',
        message: 'You have left the game'
      })
      router.push('/games')
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to leave game'
      })
    }
  })

  // Make move mutation
  const makeMoveMutation = api.games.makeMove.useMutation({
    onSuccess: () => {
      refetch()
      addToast({
        type: 'success',
        title: 'Move made',
        message: 'Your move has been recorded'
      })
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to make move'
      })
    }
  })

  // Show loading while checking authentication
  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading game...</p>
        </div>
      </div>
    )
  }

  // Don't render if not authenticated
  if (status === 'unauthenticated' || !session) {
    return null
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-500" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Game not found</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            This game may have been deleted or doesn't exist.
          </p>
          <div className="mt-6">
            <button
              onClick={() => router.push('/games')}
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              Back to Lobby
            </button>
          </div>
        </div>
      </div>
    )
  }

  const currentPlayer = game.players.find(p => p.userId === session.user.id)
  const isInGame = !!currentPlayer
  const isMyTurn = game.currentTurn === session.user.id
  const maxPlayers = game.type === GameType.DRAUGHTS ? 2 : 4
  const canJoin = !isInGame && game.status === GameStatus.WAITING && game.players.length < maxPlayers

  const handleJoinGame = () => {
    const availablePlayerNumber = Array.from({ length: maxPlayers }, (_, i) => i + 1)
      .find(num => !game.players.some(p => p.playerNumber === num))

    if (availablePlayerNumber) {
      joinGameMutation.mutate({
        gameId: game.id,
        playerNumber: availablePlayerNumber,
      })
    }
  }

  const handleLeaveGame = () => {
    if (confirm('Are you sure you want to leave this game?')) {
      leaveGameMutation.mutate({ gameId: game.id })
    }
  }

  const handleDraughtsMove = (move: DraughtsMove, newBoardState: DraughtsBoardState) => {
    // Serialize move and boardState to plain objects for tRPC validation
    const serializedMove = JSON.parse(JSON.stringify(move))
    const serializedBoardState = JSON.parse(JSON.stringify(newBoardState))

    makeMoveMutation.mutate({
      gameId: game.id,
      moveData: serializedMove,
      boardState: serializedBoardState
    })
  }

  const handleLudoMove = (pieceId: string, newBoardState: LudoBoardState) => {
    // Serialize move and boardState to plain objects for tRPC validation
    const serializedMove = JSON.parse(JSON.stringify({ pieceId }))
    const serializedBoardState = JSON.parse(JSON.stringify(newBoardState))

    makeMoveMutation.mutate({
      gameId: game.id,
      moveData: serializedMove,
      boardState: serializedBoardState
    })
  }

  const handleLudoRollDice = (roll: number, newBoardState: LudoBoardState) => {
    // Update board state when dice is rolled (for multiplayer sync)
    const serializedMove = JSON.parse(JSON.stringify({ roll, action: 'rollDice' }))
    const serializedBoardState = JSON.parse(JSON.stringify(newBoardState))

    makeMoveMutation.mutate({
      gameId: game.id,
      moveData: serializedMove,
      boardState: serializedBoardState
    })
  }

  const getGameTypeIcon = (type: GameType) => {
    return type === GameType.DRAUGHTS ? '♟️' : '🎲'
  }

  const getGameTypeName = (type: GameType) => {
    return type === GameType.DRAUGHTS ? 'Draughts' : 'Ludo'
  }

  const getStatusBadge = (status: GameStatus) => {
    const statusClasses = {
      [GameStatus.WAITING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      [GameStatus.IN_PROGRESS]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      [GameStatus.COMPLETED]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      [GameStatus.ABANDONED]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    }

    return (
      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusClasses[status]}`}>
        {status.replace('_', ' ')}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <BackButton href="/games" label="Back to Lobby" />

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{getGameTypeIcon(game.type)}</span>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {getGameTypeName(game.type)}
                </h1>
                <div className="flex items-center gap-3 mt-1">
                  {getStatusBadge(game.status)}
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {game.players.length} / {maxPlayers} players
                  </span>
                </div>
              </div>
            </div>

            {isInGame && game.status !== GameStatus.COMPLETED && game.status !== GameStatus.ABANDONED && (
              <button
                onClick={handleLeaveGame}
                disabled={leaveGameMutation.isLoading}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors duration-200"
              >
                {leaveGameMutation.isLoading ? 'Leaving...' : 'Leave Game'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Players Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Players</h2>

              <div className="space-y-3">
                {game.players.map((player, index) => (
                  <div
                    key={player.id}
                    className={`flex items-center gap-3 p-3 rounded-lg ${
                      game.currentTurn === player.userId
                        ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                        : 'bg-gray-50 dark:bg-gray-900'
                    }`}
                  >
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex items-center justify-center">
                      {player.user.image ? (
                        <img src={player.user.image} alt={player.user.username} className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {player.isAI ? (
                          <span>🤖 Computer AI</span>
                        ) : (
                          <>
                            {player.user.name || player.user.username}
                            {player.userId === session.user.id && <span className="text-blue-600 dark:text-blue-400"> (You)</span>}
                          </>
                        )}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        Player {player.playerNumber} • {player.color || 'No color'}
                        {player.isAI && player.aiDifficulty && (
                          <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                            player.aiDifficulty === 'EASY'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                              : player.aiDifficulty === 'MEDIUM'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                              : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                          }`}>
                            {player.aiDifficulty}
                          </span>
                        )}
                      </div>
                    </div>
                    {game.currentTurn === player.userId && game.status === GameStatus.IN_PROGRESS && (
                      <ClockIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-pulse" />
                    )}
                    {player.status === GamePlayerStatus.WINNER && (
                      <TrophyIcon className="w-5 h-5 text-yellow-500" />
                    )}
                  </div>
                ))}

                {/* Empty player slots */}
                {Array.from({ length: maxPlayers - game.players.length }, (_, i) => (
                  <div key={`empty-${i}`} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700">
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                    </div>
                    <div className="flex-1 text-sm text-gray-500 dark:text-gray-400">
                      Waiting for player...
                    </div>
                  </div>
                ))}
              </div>

              {canJoin && (
                <button
                  onClick={handleJoinGame}
                  disabled={joinGameMutation.isLoading}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  {joinGameMutation.isLoading ? 'Joining...' : 'Join Game'}
                </button>
              )}
            </div>

            {/* Game Info */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mt-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Game Info</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600 dark:text-gray-400">Created:</dt>
                  <dd className="text-gray-900 dark:text-white">
                    {new Date(game.createdAt).toLocaleDateString()}
                  </dd>
                </div>
                {game.startedAt && (
                  <div className="flex justify-between">
                    <dt className="text-gray-600 dark:text-gray-400">Started:</dt>
                    <dd className="text-gray-900 dark:text-white">
                      {new Date(game.startedAt).toLocaleTimeString()}
                    </dd>
                  </div>
                )}
                {game.completedAt && (
                  <div className="flex justify-between">
                    <dt className="text-gray-600 dark:text-gray-400">Completed:</dt>
                    <dd className="text-gray-900 dark:text-white">
                      {new Date(game.completedAt).toLocaleTimeString()}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Game Board */}
          <div className="lg:col-span-2" ref={gameBoardRef}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 relative">
              {/* Fullscreen Button */}
              {isSupported && game.status === GameStatus.IN_PROGRESS && (
                <button
                  onClick={toggleFullscreen}
                  className="absolute top-4 right-4 z-10 p-2 rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-colors duration-200"
                  title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                >
                  {isFullscreen ? (
                    <ArrowsPointingInIcon className="w-5 h-5" />
                  ) : (
                    <ArrowsPointingOutIcon className="w-5 h-5" />
                  )}
                </button>
              )}
              {game.status === GameStatus.WAITING ? (
                <div className="text-center py-12">
                  <ClockIcon className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                    Waiting for Players
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    The game will start once all players have joined.
                  </p>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">
                    {game.players.length} / {maxPlayers} players ready
                  </p>
                </div>
              ) : game.status === GameStatus.COMPLETED ? (
                <div className="text-center py-12">
                  <TrophyIcon className="mx-auto h-16 w-16 text-yellow-500" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                    Game Over
                  </h3>
                  {game.players.find(p => p.status === GamePlayerStatus.WINNER) && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      Winner: {game.players.find(p => p.status === GamePlayerStatus.WINNER)?.user.name ||
                               game.players.find(p => p.status === GamePlayerStatus.WINNER)?.user.username}
                    </p>
                  )}
                  <button
                    onClick={() => router.push('/games/new')}
                    className="mt-6 inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                  >
                    Play Again
                  </button>
                </div>
              ) : game.status === GameStatus.ABANDONED ? (
                <div className="text-center py-12">
                  <ExclamationTriangleIcon className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                    Game Abandoned
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    This game was abandoned by all players.
                  </p>
                </div>
              ) : game.type === GameType.DRAUGHTS ? (
                <div className={`${isFullscreen ? 'flex items-center justify-center min-h-screen p-8' : ''}`}>
                  <DraughtsBoard
                    initialState={game.boardState as DraughtsBoardState}
                    playerColor={currentPlayer?.playerNumber === 1 ? 'black' : 'white'}
                    isMyTurn={isMyTurn}
                    onMove={handleDraughtsMove}
                    disabled={makeMoveMutation.isLoading}
                  />
                </div>
              ) : game.type === GameType.LUDO ? (
                <div className={`${isFullscreen ? 'flex items-center justify-center min-h-screen p-8' : ''}`}>
                  <LudoBoard
                    initialState={game.boardState as LudoBoardState}
                    playerColor={currentPlayer?.color as LudoPlayerColor}
                    isMyTurn={isMyTurn}
                    onMove={handleLudoMove}
                    onRollDice={handleLudoRollDice}
                    disabled={makeMoveMutation.isLoading}
                  />
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-12 border-2 border-dashed border-gray-300 dark:border-gray-700">
                    <span className="text-6xl">{getGameTypeIcon(game.type)}</span>
                    <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                      {getGameTypeName(game.type)} - Unknown Game Type
                    </h3>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      This game type is not yet supported.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
