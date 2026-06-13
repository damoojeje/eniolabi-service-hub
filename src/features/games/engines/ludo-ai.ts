/**
 * Ludo AI Engine
 * Implements AI opponents with multiple difficulty levels
 * NOTE: This requires full Ludo engine implementation to be functional
 */

import {
  LudoEngine,
  LudoBoardState,
  LudoPlayerColor,
  LudoPiece,
  LudoPlayer
} from './ludo'
import { AIDifficulty } from '@prisma/client'

interface MoveOption {
  pieceId: string
  score: number
}

export class LudoAI {
  private engine: LudoEngine
  private difficulty: AIDifficulty
  private aiColor: LudoPlayerColor

  constructor(boardState: LudoBoardState, difficulty: AIDifficulty, aiColor: LudoPlayerColor) {
    this.engine = new LudoEngine(boardState)
    this.difficulty = difficulty
    this.aiColor = aiColor
  }

  /**
   * Calculate and return the best move for AI
   */
  calculateMove(diceRoll: number): string | null {
    // TODO: Once Ludo engine has getValidMoves(), use it here
    // For now, this is a framework for future implementation

    const validMoves = this.getValidMovesPlaceholder(diceRoll)

    if (validMoves.length === 0) {
      return null
    }

    switch (this.difficulty) {
      case AIDifficulty.EASY:
        return this.getRandomMove(validMoves)
      case AIDifficulty.MEDIUM:
        return this.getMediumMove(validMoves)
      case AIDifficulty.HARD:
        return this.getHardMove(validMoves)
      default:
        return this.getRandomMove(validMoves)
    }
  }

  /**
   * Get valid moves placeholder
   * TODO: Replace with actual engine.getValidMoves() when implemented
   */
  private getValidMovesPlaceholder(diceRoll: number): string[] {
    const boardState = this.engine.getBoardState()
    const currentPlayer = boardState.players.find(p => p.color === this.aiColor)

    if (!currentPlayer) {
      return []
    }

    const validPieces: string[] = []

    // If roll is 6, can move any piece (including from home)
    if (diceRoll === 6) {
      currentPlayer.pieces.forEach(piece => {
        if (!piece.finished) {
          validPieces.push(piece.id)
        }
      })
    } else {
      // Can only move pieces that are on the board
      currentPlayer.pieces.forEach(piece => {
        if (!piece.inHome && !piece.finished) {
          validPieces.push(piece.id)
        }
      })
    }

    return validPieces
  }

  /**
   * EASY: Select a random valid piece to move
   */
  private getRandomMove(validMoves: string[]): string {
    const randomIndex = Math.floor(Math.random() * validMoves.length)
    return validMoves[randomIndex]
  }

  /**
   * MEDIUM: Use simple strategy
   */
  private getMediumMove(validMoves: string[]): string {
    const evaluations: MoveOption[] = validMoves.map(pieceId => ({
      pieceId,
      score: this.evaluateMoveBasic(pieceId)
    }))

    evaluations.sort((a, b) => b.score - a.score)

    // Add some randomness - pick from top 3 moves
    const topMoves = evaluations.slice(0, Math.min(3, evaluations.length))
    const randomIndex = Math.floor(Math.random() * topMoves.length)
    return topMoves[randomIndex].pieceId
  }

  /**
   * HARD: Use advanced strategy
   */
  private getHardMove(validMoves: string[]): string {
    const evaluations: MoveOption[] = validMoves.map(pieceId => ({
      pieceId,
      score: this.evaluateMoveAdvanced(pieceId)
    }))

    evaluations.sort((a, b) => b.score - a.score)

    // Small chance of picking 2nd best for unpredictability
    if (evaluations.length > 1 && Math.random() < 0.1) {
      return evaluations[1].pieceId
    }

    return evaluations[0].pieceId
  }

  /**
   * Basic move evaluation (for MEDIUM difficulty)
   */
  private evaluateMoveBasic(pieceId: string): number {
    let score = 0
    const boardState = this.engine.getBoardState()
    const currentPlayer = boardState.players.find(p => p.color === this.aiColor)

    if (!currentPlayer) {
      return 0
    }

    const piece = currentPlayer.pieces.find(p => p.id === pieceId)
    if (!piece) {
      return 0
    }

    // Prioritize getting pieces out of home
    if (piece.inHome) {
      score += 50
    }

    // Prioritize pieces closer to finish
    score += piece.position * 2

    // Bonus for pieces in home stretch
    if (piece.position >= 57 && piece.position < 63) {
      score += 30
    }

    return score
  }

  /**
   * Advanced move evaluation (for HARD difficulty)
   */
  private evaluateMoveAdvanced(pieceId: string): number {
    let score = this.evaluateMoveBasic(pieceId)
    const boardState = this.engine.getBoardState()
    const currentPlayer = boardState.players.find(p => p.color === this.aiColor)

    if (!currentPlayer) {
      return 0
    }

    const piece = currentPlayer.pieces.find(p => p.id === pieceId)
    if (!piece) {
      return 0
    }

    const diceRoll = boardState.diceRoll || 0
    const newPosition = piece.position + diceRoll

    // Check if move will capture opponent piece
    const willCapture = this.checkForCapture(newPosition, piece.color)
    if (willCapture) {
      score += 40
    }

    // Check if move will land on safe square
    const isSafeSquare = this.isSafePosition(newPosition)
    if (isSafeSquare) {
      score += 15
    } else {
      // Penalize if landing where opponent can capture
      const canBeCaptured = this.checkVulnerability(newPosition, piece.color)
      if (canBeCaptured) {
        score -= 25
      }
    }

    // Strategic positioning - keep pieces spread out
    const piecesAtPosition = currentPlayer.pieces.filter(
      p => p.position === newPosition && !p.inHome
    ).length
    if (piecesAtPosition > 1) {
      score -= 10 // Avoid stacking pieces
    }

    // Endgame strategy - prioritize closest piece to finish
    const piecesFinished = currentPlayer.pieces.filter(p => p.finished).length
    if (piecesFinished >= 2) {
      // In endgame, focus on the leading pieces
      if (piece.position > 50) {
        score += 20
      }
    }

    return score
  }

  /**
   * Check if position will result in capturing opponent piece
   * TODO: Implement with real game rules
   */
  private checkForCapture(position: number, color: LudoPlayerColor): boolean {
    const boardState = this.engine.getBoardState()

    for (const player of boardState.players) {
      if (player.color === color) continue

      for (const piece of player.pieces) {
        if (piece.position === position && !piece.inHome && !piece.finished) {
          return true
        }
      }
    }

    return false
  }

  /**
   * Check if position is a safe square
   * TODO: Implement with real Ludo safe square positions
   */
  private isSafePosition(position: number): boolean {
    // Safe squares in Ludo are typically at positions: 1, 9, 14, 22, 27, 35, 40, 48
    // and all home stretch positions (57-62)
    const safeSquares = [1, 9, 14, 22, 27, 35, 40, 48]
    const isHomeStretch = position >= 57 && position < 63

    return safeSquares.includes(position) || isHomeStretch
  }

  /**
   * Check if piece will be vulnerable to capture at this position
   */
  private checkVulnerability(position: number, color: LudoPlayerColor): boolean {
    const boardState = this.engine.getBoardState()

    for (const player of boardState.players) {
      if (player.color === color) continue

      for (const piece of player.pieces) {
        if (piece.inHome || piece.finished) continue

        // Check if opponent piece can reach this position with any dice roll (1-6)
        for (let roll = 1; roll <= 6; roll++) {
          if (piece.position + roll === position) {
            return true
          }
        }
      }
    }

    return false
  }
}

/**
 * Helper function to calculate AI move for Ludo
 */
export function calculateLudoAIMove(
  boardState: LudoBoardState,
  difficulty: AIDifficulty,
  aiColor: LudoPlayerColor,
  diceRoll: number
): string | null {
  const ai = new LudoAI(boardState, difficulty, aiColor)
  return ai.calculateMove(diceRoll)
}
