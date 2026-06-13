/**
 * LudoPiece Component
 * Renders an individual Ludo game piece with color and animations
 */

import React from 'react'
import type { LudoPlayerColor } from '../engines/ludo'

interface LudoPieceProps {
  color: LudoPlayerColor
  isSelected?: boolean
  isHighlighted?: boolean
  canMove?: boolean
  onClick?: () => void
  size?: 'small' | 'medium' | 'large'
  className?: string
}

const COLOR_CLASSES: Record<LudoPlayerColor, { bg: string; border: string; shadow: string }> = {
  red: {
    bg: 'bg-red-500',
    border: 'border-red-700',
    shadow: 'shadow-red-500/50',
  },
  blue: {
    bg: 'bg-blue-500',
    border: 'border-blue-700',
    shadow: 'shadow-blue-500/50',
  },
  green: {
    bg: 'bg-green-500',
    border: 'border-green-700',
    shadow: 'shadow-green-500/50',
  },
  yellow: {
    bg: 'bg-yellow-400',
    border: 'border-yellow-600',
    shadow: 'shadow-yellow-400/50',
  },
}

const SIZE_CLASSES = {
  small: 'w-6 h-6',
  medium: 'w-8 h-8',
  large: 'w-10 h-10',
}

export function LudoPiece({
  color,
  isSelected = false,
  isHighlighted = false,
  canMove = false,
  onClick,
  size = 'medium',
  className = '',
}: LudoPieceProps) {
  const colorStyles = COLOR_CLASSES[color]
  const sizeClass = SIZE_CLASSES[size]

  return (
    <div
      onClick={onClick}
      className={`
        ${sizeClass}
        ${colorStyles.bg}
        ${colorStyles.border}
        ${className}
        rounded-full
        border-4
        relative
        transition-all
        duration-300
        ${canMove ? 'cursor-pointer hover:scale-110 hover:shadow-lg ' + colorStyles.shadow : ''}
        ${isSelected ? 'scale-125 shadow-xl ring-4 ring-white dark:ring-gray-800 ' + colorStyles.shadow : ''}
        ${isHighlighted ? 'animate-pulse shadow-lg ' + colorStyles.shadow : ''}
        ${onClick && !canMove ? 'cursor-not-allowed opacity-60' : ''}
      `}
    >
      {/* Inner circle for depth effect */}
      <div className="absolute inset-1 bg-white/20 rounded-full" />

      {/* Center dot for detail */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-2 h-2 bg-white/40 rounded-full" />
      </div>

      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute -inset-1 rounded-full border-2 border-white dark:border-gray-200 animate-ping opacity-75" />
      )}

      {/* Move indicator */}
      {canMove && !isSelected && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-gray-800 animate-bounce" />
      )}
    </div>
  )
}

/**
 * Stacked pieces component for when multiple pieces are on same position
 */
interface StackedPiecesProps {
  pieces: Array<{ id: string; color: LudoPlayerColor }>
  onClick?: (pieceId: string) => void
  selectedPieceId?: string
  canMove?: boolean
  size?: 'small' | 'medium' | 'large'
}

export function StackedPieces({
  pieces,
  onClick,
  selectedPieceId,
  canMove = false,
  size = 'medium',
}: StackedPiecesProps) {
  if (pieces.length === 0) return null

  if (pieces.length === 1) {
    const piece = pieces[0]
    return (
      <LudoPiece
        color={piece.color}
        isSelected={selectedPieceId === piece.id}
        canMove={canMove}
        onClick={() => onClick?.(piece.id)}
        size={size}
      />
    )
  }

  // Stack multiple pieces with slight offset
  return (
    <div className="relative" style={{ width: SIZE_CLASSES[size].split(' ')[0], height: SIZE_CLASSES[size].split(' ')[0] }}>
      {pieces.map((piece, index) => (
        <div
          key={piece.id}
          className="absolute"
          style={{
            left: `${index * 4}px`,
            top: `${index * 4}px`,
            zIndex: selectedPieceId === piece.id ? 10 : index,
          }}
        >
          <LudoPiece
            color={piece.color}
            isSelected={selectedPieceId === piece.id}
            canMove={canMove}
            onClick={() => onClick?.(piece.id)}
            size={size}
          />
        </div>
      ))}
    </div>
  )
}
