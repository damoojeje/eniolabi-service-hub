/**
 * LudoBoard Component
 * Complete Ludo game board with interactive pieces
 */

import React, { useState, useEffect } from 'react'
import {
  LudoEngine,
  LudoPlayerColor,
  LudoBoardState,
  LudoPiece as LudoPieceType,
  ValidMove,
  LUDO_CONSTANTS,
} from '../engines/ludo'
import { LudoPiece, StackedPieces } from './LudoPiece'
import { LudoDice } from './LudoDice'

const { STARTING_POSITIONS, SAFE_POSITIONS, HOME_POSITION, FINISH_POSITION } = LUDO_CONSTANTS

interface LudoBoardProps {
  initialState: LudoBoardState
  playerColor: LudoPlayerColor
  isMyTurn: boolean
  onMove: (pieceId: string, newBoardState: LudoBoardState) => void
  onRollDice?: (roll: number, newBoardState: LudoBoardState) => void
  disabled?: boolean
}

const COLOR_STYLES: Record<LudoPlayerColor, { bg: string; light: string; border: string }> = {
  red: { bg: 'bg-red-200 dark:bg-red-900', light: 'bg-red-50 dark:bg-red-950', border: 'border-red-400 dark:border-red-600' },
  blue: { bg: 'bg-blue-200 dark:bg-blue-900', light: 'bg-blue-50 dark:bg-blue-950', border: 'border-blue-400 dark:border-blue-600' },
  green: { bg: 'bg-green-200 dark:bg-green-900', light: 'bg-green-50 dark:bg-green-950', border: 'border-green-400 dark:border-green-600' },
  yellow: { bg: 'bg-yellow-200 dark:bg-yellow-900', light: 'bg-yellow-50 dark:bg-yellow-950', border: 'border-yellow-400 dark:border-yellow-600' },
}

export function LudoBoard({
  initialState,
  playerColor,
  isMyTurn,
  onMove,
  onRollDice,
  disabled = false,
}: LudoBoardProps) {
  const [engine] = useState(() => new LudoEngine(initialState))
  const [boardState, setBoardState] = useState<LudoBoardState>(initialState)
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null)
  const [validMoves, setValidMoves] = useState<ValidMove[]>([])
  const [isRolling, setIsRolling] = useState(false)

  // Update engine state when initialState changes
  useEffect(() => {
    engine.importState(initialState)
    setBoardState(engine.getBoardState())
    setSelectedPieceId(null)
    setValidMoves([])
  }, [initialState, engine])

  // Calculate valid moves when dice is rolled
  useEffect(() => {
    if (boardState.diceRoll !== null) {
      const moves = engine.getValidMoves()
      setValidMoves(moves)
    } else {
      setValidMoves([])
    }
  }, [boardState.diceRoll, boardState, engine])

  const currentPlayer = boardState.players[boardState.currentPlayerIndex]
  const isCurrentPlayer = currentPlayer.color === playerColor

  const handleRollDice = () => {
    if (!isMyTurn || disabled || isRolling || boardState.diceRoll !== null) return

    setIsRolling(true)

    setTimeout(() => {
      const roll = engine.rollDice()
      const newState = engine.getBoardState()
      setBoardState(newState)
      setIsRolling(false)

      if (onRollDice) {
        onRollDice(roll, newState)
      }

      // Auto-skip if no valid moves
      setTimeout(() => {
        const moves = engine.getValidMoves()
        if (moves.length === 0 && roll !== 6) {
          engine.skipTurn()
          const skippedState = engine.getBoardState()
          setBoardState(skippedState)
          if (onRollDice) {
            onRollDice(roll, skippedState)
          }
        }
      }, 500)
    }, 1000)
  }

  const handlePieceClick = (pieceId: string) => {
    if (!isMyTurn || disabled || boardState.diceRoll === null) return

    const move = validMoves.find((m) => m.pieceId === pieceId)
    if (!move) return

    // Make the move
    const success = engine.makeMove(pieceId)
    if (success) {
      const newState = engine.getBoardState()
      setBoardState(newState)
      setSelectedPieceId(null)
      setValidMoves([])
      onMove(pieceId, newState)
    }
  }

  const getPiecesAtPosition = (position: number) => {
    const pieces: Array<{ id: string; color: LudoPlayerColor; canMove: boolean }> = []

    boardState.players.forEach((player) => {
      player.pieces.forEach((piece) => {
        if (piece.position === position && !piece.inHome && !piece.finished) {
          const canMove = validMoves.some((m) => m.pieceId === piece.id)
          pieces.push({ id: piece.id, color: piece.color, canMove })
        }
      })
    })

    return pieces
  }

  const renderSquare = (position: number, color?: LudoPlayerColor) => {
    const pieces = getPiecesAtPosition(position)
    const isSafe = SAFE_POSITIONS.includes(position)
    const isStart = Object.values(STARTING_POSITIONS).includes(position)

    return (
      <div
        className={`
          relative
          w-8 h-8
          flex items-center justify-center
          border border-gray-300 dark:border-gray-600
          ${color ? COLOR_STYLES[color].light : 'bg-white dark:bg-gray-800'}
          ${isSafe ? 'ring-2 ring-amber-400' : ''}
          ${isStart ? 'ring-2 ring-blue-400' : ''}
        `}
      >
        {pieces.length > 0 && (
          <StackedPieces
            pieces={pieces}
            onClick={handlePieceClick}
            selectedPieceId={selectedPieceId}
            canMove={pieces.some((p) => p.canMove)}
            size="small"
          />
        )}
        {isSafe && pieces.length === 0 && (
          <div className="w-3 h-3 bg-amber-400 rounded-full opacity-30" />
        )}
      </div>
    )
  }

  const renderHomeArea = (color: LudoPlayerColor) => {
    const player = boardState.players.find((p) => p.color === color)
    if (!player) return null

    const homePieces = player.pieces.filter((p) => p.inHome)
    const styles = COLOR_STYLES[color]

    return (
      <div className={`w-48 h-48 ${styles.bg} border-4 ${styles.border} rounded-lg p-4 flex items-center justify-center`}>
        <div className={`w-32 h-32 ${styles.light} rounded-lg border-2 ${styles.border} grid grid-cols-2 gap-2 p-3`}>
          {[0, 1, 2, 3].map((index) => {
            const piece = homePieces[index]
            const canMove = piece ? validMoves.some((m) => m.pieceId === piece.id) : false

            return (
              <div key={index} className="flex items-center justify-center">
                {piece && (
                  <LudoPiece
                    color={color}
                    canMove={canMove}
                    isSelected={selectedPieceId === piece.id}
                    onClick={() => handlePieceClick(piece.id)}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderHomeStretch = (color: LudoPlayerColor, orientation: 'horizontal' | 'vertical') => {
    const player = boardState.players.find((p) => p.color === color)
    if (!player) return null

    const styles = COLOR_STYLES[color]
    const positions = orientation === 'horizontal' ? [52, 53, 54, 55, 56] : [56, 55, 54, 53, 52]

    const squares = positions.map((pos) => {
      const pieces = player.pieces.filter((p) => p.position === pos).map((p) => ({
        id: p.id,
        color: p.color,
        canMove: validMoves.some((m) => m.pieceId === p.id),
      }))

      return (
        <div key={pos} className={`w-8 h-8 ${styles.light} border ${styles.border} flex items-center justify-center`}>
          {pieces.length > 0 && (
            <StackedPieces
              pieces={pieces}
              onClick={handlePieceClick}
              selectedPieceId={selectedPieceId}
              canMove={pieces.some((p) => p.canMove)}
              size="small"
            />
          )}
        </div>
      )
    })

    return (
      <div className={orientation === 'horizontal' ? 'flex' : 'flex flex-col'}>
        {squares}
      </div>
    )
  }

  const renderCenter = () => {
    // Count finished pieces for each player
    const finishedCounts = boardState.players.reduce((acc, player) => {
      acc[player.color] = player.pieces.filter((p) => p.finished).length
      return acc
    }, {} as Record<LudoPlayerColor, number>)

    return (
      <div className="w-24 h-24 bg-gradient-to-br from-yellow-200 to-yellow-400 dark:from-yellow-600 dark:to-yellow-800 rounded-full flex items-center justify-center shadow-lg border-4 border-yellow-500">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800 dark:text-white">🏆</div>
          <div className="text-xs text-gray-700 dark:text-gray-200 mt-1 space-y-0.5">
            {boardState.players.map((player) => (
              <div key={player.color} className="flex items-center gap-1 justify-center">
                <div className={`w-2 h-2 rounded-full ${COLOR_STYLES[player.color].bg}`} />
                <span>{finishedCounts[player.color]}/4</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-center justify-center p-4">
      {/* Main Board */}
      <div className="relative">
        {/* Board container */}
        <div className="grid grid-cols-[repeat(15,_2rem)] grid-rows-[repeat(15,_2rem)] gap-0 bg-gray-100 dark:bg-gray-900 p-2 rounded-lg shadow-2xl">
          {/* Top-left home (Green) */}
          <div className="col-start-1 col-span-6 row-start-1 row-span-6">
            {renderHomeArea('green')}
          </div>

          {/* Top-right home (Yellow) */}
          <div className="col-start-10 col-span-6 row-start-1 row-span-6">
            {renderHomeArea('yellow')}
          </div>

          {/* Bottom-left home (Red) */}
          <div className="col-start-1 col-span-6 row-start-10 row-span-6">
            {renderHomeArea('red')}
          </div>

          {/* Bottom-right home (Blue) */}
          <div className="col-start-10 col-span-6 row-start-10 row-span-6">
            {renderHomeArea('blue')}
          </div>

          {/* Vertical tracks */}
          {/* Left column */}
          <div className="col-start-7 row-start-1 row-span-6 flex flex-col">
            {[12, 11, 10, 9, 8, 7].map((pos) => renderSquare(pos, 'green'))}
          </div>

          {/* Left-middle column */}
          <div className="col-start-8 row-start-1 row-span-6 flex flex-col">
            {[13, 14, 15, 16, 17, 18].map((pos) => renderSquare(pos))}
          </div>

          {/* Right-middle column */}
          <div className="col-start-8 row-start-10 row-span-6 flex flex-col">
            {[25, 24, 23, 22, 21, 20].map((pos) => renderSquare(pos))}
          </div>

          {/* Right column */}
          <div className="col-start-9 row-start-10 row-span-6 flex flex-col">
            {[26, 27, 28, 29, 30, 31].map((pos) => renderSquare(pos, 'yellow'))}
          </div>

          {/* Horizontal tracks */}
          {/* Top row */}
          <div className="col-start-1 col-span-6 row-start-7 flex">
            {[51, 50, 49, 48, 47, 46].map((pos) => renderSquare(pos))}
          </div>

          {/* Top-middle row */}
          <div className="col-start-1 col-span-6 row-start-8 flex">
            {[0, 1, 2, 3, 4, 5].map((pos) => renderSquare(pos, 'red'))}
          </div>

          {/* Bottom-middle row */}
          <div className="col-start-10 col-span-6 row-start-8 flex">
            {[38, 39, 40, 41, 42, 43].map((pos) => renderSquare(pos, 'blue'))}
          </div>

          {/* Bottom row */}
          <div className="col-start-10 col-span-6 row-start-9 flex">
            {[37, 36, 35, 34, 33, 32].map((pos) => renderSquare(pos))}
          </div>

          {/* Home stretches */}
          <div className="col-start-7 row-start-8 flex">
            {renderHomeStretch('red', 'horizontal')}
          </div>

          <div className="col-start-9 row-start-8 flex">
            {renderHomeStretch('blue', 'horizontal')}
          </div>

          <div className="col-start-8 row-start-7 flex flex-col">
            {renderHomeStretch('green', 'vertical')}
          </div>

          <div className="col-start-8 row-start-9 flex flex-col">
            {renderHomeStretch('yellow', 'vertical')}
          </div>

          {/* Center finish area */}
          <div className="col-start-8 row-start-8 flex items-center justify-center">
            {renderCenter()}
          </div>
        </div>
      </div>

      {/* Game Controls */}
      <div className="flex flex-col items-center gap-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 min-w-[280px]">
        {/* Current player indicator */}
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Current Player</p>
          <div className={`px-6 py-3 ${COLOR_STYLES[currentPlayer.color].bg} rounded-lg border-2 ${COLOR_STYLES[currentPlayer.color].border}`}>
            <p className="font-bold text-gray-900 dark:text-white capitalize">{currentPlayer.color}</p>
          </div>
        </div>

        {/* Dice */}
        <LudoDice
          value={boardState.diceRoll}
          isRolling={isRolling}
          onRoll={isMyTurn && !disabled && boardState.diceRoll === null ? handleRollDice : undefined}
          disabled={!isMyTurn || disabled || boardState.diceRoll !== null}
        />

        {/* Game stats */}
        <div className="w-full space-y-3">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Game Progress</p>
          {boardState.players.map((player) => {
            const finished = player.pieces.filter((p) => p.finished).length
            const onBoard = player.pieces.filter((p) => !p.inHome && !p.finished).length
            const inHome = player.pieces.filter((p) => p.inHome).length

            return (
              <div key={player.color} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full ${COLOR_STYLES[player.color].bg}`} />
                <div className="flex-1">
                  <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                    <span className="capitalize font-medium">{player.color}</span>
                    <span>{finished}/4</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                    <div
                      className={`h-2 rounded-full ${COLOR_STYLES[player.color].bg} transition-all duration-500`}
                      style={{ width: `${(finished / 4) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Instructions */}
        {isMyTurn && !disabled && (
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            {boardState.diceRoll === null ? (
              <p>Click &quot;Roll Dice&quot; to play</p>
            ) : validMoves.length === 0 ? (
              <p>No valid moves. Next player&apos;s turn...</p>
            ) : (
              <p>Click a piece to move it</p>
            )}
          </div>
        )}

        {/* Game over message */}
        {boardState.gameOver && (
          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-2 border-yellow-400">
            <p className="font-bold text-yellow-800 dark:text-yellow-300">🎉 Game Over!</p>
            {boardState.winner && (
              <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1 capitalize">
                {boardState.winner} wins!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
