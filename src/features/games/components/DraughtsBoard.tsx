'use client'

/**
 * Draughts Board Component
 * Interactive game board for playing Draughts/Checkers
 */

import React, { useState, useEffect } from 'react'
import {
  DraughtsEngine,
  BoardState,
  Position,
  Move,
  Piece,
  PlayerColor
} from '../engines/draughts'

interface DraughtsBoardProps {
  initialState?: BoardState
  playerColor: PlayerColor
  isMyTurn: boolean
  onMove: (move: Move, newBoardState: BoardState) => void
  disabled?: boolean
}

export function DraughtsBoard({
  initialState,
  playerColor,
  isMyTurn,
  onMove,
  disabled = false
}: DraughtsBoardProps) {
  const [engine] = useState(() => new DraughtsEngine(initialState))
  const [boardState, setBoardState] = useState<BoardState>(() => engine.getBoardState())
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null)
  const [validMoves, setValidMoves] = useState<Move[]>([])
  const [highlightedSquares, setHighlightedSquares] = useState<Position[]>([])

  // Update board state when initial state changes
  useEffect(() => {
    if (initialState) {
      engine.importState(initialState)
      setBoardState(engine.getBoardState())
    }
  }, [initialState, engine])

  // Handle piece selection
  const handleSquareClick = (row: number, col: number) => {
    if (disabled || !isMyTurn || boardState.gameOver) {
      return
    }

    const clickedPiece = boardState.pieces.find(
      p => p.position.row === row && p.position.col === col
    )

    // If clicking on own piece, select it
    if (clickedPiece && clickedPiece.color === playerColor) {
      setSelectedPiece(clickedPiece)
      const moves = engine.getValidMoves(clickedPiece)
      setValidMoves(moves)
      setHighlightedSquares(moves.map(m => m.to))
      return
    }

    // If a piece is selected and clicking on a valid move square
    if (selectedPiece) {
      const targetMove = validMoves.find(
        m => m.to.row === row && m.to.col === col
      )

      if (targetMove) {
        // Make the move
        const success = engine.makeMove(targetMove)
        if (success) {
          const newState = engine.exportState()
          setBoardState(newState)
          onMove(targetMove, newState)
        }
      }

      // Clear selection
      setSelectedPiece(null)
      setValidMoves([])
      setHighlightedSquares([])
    }
  }

  // Check if a square is highlighted
  const isHighlighted = (row: number, col: number): boolean => {
    return highlightedSquares.some(
      sq => sq.row === row && sq.col === col
    )
  }

  // Check if a square has the selected piece
  const isSelected = (row: number, col: number): boolean => {
    return selectedPiece !== null &&
           selectedPiece.position.row === row &&
           selectedPiece.position.col === col
  }

  // Get piece at position
  const getPieceAt = (row: number, col: number): Piece | null => {
    return boardState.pieces.find(
      p => p.position.row === row && p.position.col === col
    ) || null
  }

  // Render a single square
  const renderSquare = (row: number, col: number) => {
    const isDark = (row + col) % 2 === 1
    const piece = getPieceAt(row, col)
    const highlighted = isHighlighted(row, col)
    const selected = isSelected(row, col)

    return (
      <button
        key={`${row}-${col}`}
        onClick={() => handleSquareClick(row, col)}
        disabled={disabled}
        className={`
          aspect-square flex items-center justify-center relative transition-all duration-200
          ${isDark
            ? 'bg-amber-800 dark:bg-amber-900'
            : 'bg-amber-100 dark:bg-amber-200'
          }
          ${highlighted ? 'ring-4 ring-green-500 ring-inset' : ''}
          ${selected ? 'ring-4 ring-blue-500 ring-inset' : ''}
          ${!disabled && isMyTurn && !boardState.gameOver ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed'}
        `}
      >
        {piece && (
          <div
            className={`
              w-4/5 h-4/5 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200
              ${piece.color === 'black'
                ? 'bg-gray-900 border-4 border-gray-700'
                : 'bg-white border-4 border-gray-200'
              }
              ${selected ? 'scale-110' : 'scale-100'}
              ${!disabled && piece.color === playerColor && isMyTurn ? 'hover:scale-105' : ''}
            `}
          >
            {piece.type === 'king' && (
              <span className={`text-2xl ${piece.color === 'black' ? 'text-yellow-400' : 'text-yellow-600'}`}>
                ♔
              </span>
            )}
          </div>
        )}
        {highlighted && !piece && (
          <div className="w-3 h-3 rounded-full bg-green-500 opacity-60 animate-pulse"></div>
        )}
      </button>
    )
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Game Status */}
      <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Current Turn:
            </span>
            <span className={`ml-2 text-lg font-bold ${
              boardState.currentPlayer === 'black' ? 'text-gray-900 dark:text-white' : 'text-gray-600'
            }`}>
              {boardState.currentPlayer === 'black' ? 'Black' : 'White'}
            </span>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-xs text-gray-600 dark:text-gray-400">Black</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {boardState.pieces.filter(p => p.color === 'black').length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-600 dark:text-gray-400">White</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {boardState.pieces.filter(p => p.color === 'white').length}
              </div>
            </div>
          </div>
        </div>

        {boardState.gameOver && (
          <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200 text-center">
              Game Over! Winner: {boardState.winner === 'black' ? 'Black' : 'White'}
            </p>
          </div>
        )}

        {!boardState.gameOver && isMyTurn && (
          <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200 text-center">
              Your turn! ({playerColor === 'black' ? 'Black' : 'White'})
            </p>
          </div>
        )}

        {!boardState.gameOver && !isMyTurn && (
          <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-700 rounded-lg">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 text-center">
              Waiting for opponent...
            </p>
          </div>
        )}
      </div>

      {/* Game Board */}
      <div className="bg-amber-950 p-4 rounded-lg shadow-2xl border-4 border-amber-900">
        <div className="grid grid-cols-8 gap-0 rounded-lg overflow-hidden">
          {Array.from({ length: 8 }, (_, row) =>
            Array.from({ length: 8 }, (_, col) => renderSquare(row, col))
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
          {selectedPiece
            ? `Selected piece at row ${selectedPiece.position.row + 1}, column ${selectedPiece.position.col + 1}. Click a highlighted square to move.`
            : 'Click on your piece to select it, then click on a highlighted square to move.'
          }
        </p>
      </div>
    </div>
  )
}
