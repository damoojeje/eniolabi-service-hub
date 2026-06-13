/**
 * Draughts AI Engine
 * Implements AI opponents with multiple difficulty levels
 */

import {
  DraughtsEngine,
  BoardState,
  Move,
  Piece,
  PlayerColor,
  Position
} from './draughts'
import { AIDifficulty } from '@prisma/client'

interface MoveEvaluation {
  move: Move
  score: number
}

export class DraughtsAI {
  private engine: DraughtsEngine
  private difficulty: AIDifficulty
  private aiColor: PlayerColor

  constructor(boardState: BoardState, difficulty: AIDifficulty, aiColor: PlayerColor) {
    this.engine = new DraughtsEngine(boardState)
    this.difficulty = difficulty
    this.aiColor = aiColor
  }

  /**
   * Calculate and return the best move for AI
   */
  calculateMove(): Move | null {
    const validMoves = this.engine.getAllValidMoves()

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
   * EASY: Select a random valid move
   */
  private getRandomMove(validMoves: Move[]): Move {
    const randomIndex = Math.floor(Math.random() * validMoves.length)
    return validMoves[randomIndex]
  }

  /**
   * MEDIUM: Use basic strategy
   */
  private getMediumMove(validMoves: Move[]): Move {
    const evaluations: MoveEvaluation[] = validMoves.map(move => ({
      move,
      score: this.evaluateMoveBasic(move)
    }))

    // Sort by score descending
    evaluations.sort((a, b) => b.score - a.score)

    // Add some randomness - pick from top 3 moves
    const topMoves = evaluations.slice(0, Math.min(3, evaluations.length))
    const randomIndex = Math.floor(Math.random() * topMoves.length)
    return topMoves[randomIndex].move
  }

  /**
   * HARD: Use advanced strategy with look-ahead
   */
  private getHardMove(validMoves: Move[]): Move {
    const evaluations: MoveEvaluation[] = validMoves.map(move => ({
      move,
      score: this.evaluateMoveAdvanced(move)
    }))

    // Sort by score descending
    evaluations.sort((a, b) => b.score - a.score)

    // Pick the best move (with small chance of picking 2nd best for unpredictability)
    if (evaluations.length > 1 && Math.random() < 0.1) {
      return evaluations[1].move
    }

    return evaluations[0].move
  }

  /**
   * Basic move evaluation (for MEDIUM difficulty)
   */
  private evaluateMoveBasic(move: Move): number {
    let score = 0

    // Strongly favor captures
    if (move.captured && move.captured.length > 0) {
      score += move.captured.length * 50
    }

    // Favor moves toward opponent's side
    const direction = this.aiColor === 'black' ? 1 : -1
    score += (move.to.row - move.from.row) * direction * 5

    // Favor center positions
    const centerDistance = Math.abs(move.to.col - 3.5)
    score += (3.5 - centerDistance) * 3

    // Check if move creates a king
    const willBecomeKing = (
      (this.aiColor === 'black' && move.to.row === 7) ||
      (this.aiColor === 'white' && move.to.row === 0)
    )
    if (willBecomeKing) {
      score += 30
    }

    return score
  }

  /**
   * Advanced move evaluation (for HARD difficulty)
   */
  private evaluateMoveAdvanced(move: Move): number {
    let score = this.evaluateMoveBasic(move)

    // Simulate the move and evaluate resulting position
    const testEngine = new DraughtsEngine(this.engine.exportState())
    testEngine.makeMove(move)
    const newState = testEngine.exportState()

    // Material advantage
    const materialScore = this.evaluateMaterial(newState)
    score += materialScore * 10

    // Positional advantages
    score += this.evaluatePosition(newState)

    // King count advantage
    const kingScore = this.evaluateKings(newState)
    score += kingScore * 15

    // Look ahead - check opponent's best response
    const opponentBestMove = this.getOpponentBestMove(testEngine)
    if (opponentBestMove) {
      // Penalize if opponent can capture after this move
      if (opponentBestMove.captured && opponentBestMove.captured.length > 0) {
        score -= opponentBestMove.captured.length * 20
      }
    }

    // Defensive positioning - avoid edges unless necessary
    if (move.to.col === 0 || move.to.col === 7) {
      score -= 5
    }

    return score
  }

  /**
   * Evaluate material advantage (piece count difference)
   */
  private evaluateMaterial(boardState: BoardState): number {
    const aiPieces = boardState.pieces.filter(p => p.color === this.aiColor)
    const opponentPieces = boardState.pieces.filter(p => p.color !== this.aiColor)
    return aiPieces.length - opponentPieces.length
  }

  /**
   * Evaluate positional advantages
   */
  private evaluatePosition(boardState: BoardState): number {
    let score = 0
    const aiPieces = boardState.pieces.filter(p => p.color === this.aiColor)

    for (const piece of aiPieces) {
      // Favor central positions
      const centerDistance = Math.abs(piece.position.col - 3.5) + Math.abs(piece.position.row - 3.5)
      score += (7 - centerDistance) * 2

      // Reward advancement
      if (this.aiColor === 'black') {
        score += piece.position.row * 2
      } else {
        score += (7 - piece.position.row) * 2
      }
    }

    return score
  }

  /**
   * Evaluate king advantage
   */
  private evaluateKings(boardState: BoardState): number {
    const aiKings = boardState.pieces.filter(p => p.color === this.aiColor && p.type === 'king').length
    const opponentKings = boardState.pieces.filter(p => p.color !== this.aiColor && p.type === 'king').length
    return aiKings - opponentKings
  }

  /**
   * Get opponent's best move (for defensive evaluation)
   */
  private getOpponentBestMove(engine: DraughtsEngine): Move | null {
    const validMoves = engine.getAllValidMoves()
    if (validMoves.length === 0) {
      return null
    }

    // Simple evaluation for opponent - prioritize captures
    const captures = validMoves.filter(m => m.captured && m.captured.length > 0)
    if (captures.length > 0) {
      // Return capture with most pieces
      captures.sort((a, b) => (b.captured?.length || 0) - (a.captured?.length || 0))
      return captures[0]
    }

    return validMoves[0]
  }
}

/**
 * Helper function to calculate AI move
 */
export function calculateDraughtsAIMove(
  boardState: BoardState,
  difficulty: AIDifficulty,
  aiColor: PlayerColor
): Move | null {
  const ai = new DraughtsAI(boardState, difficulty, aiColor)
  return ai.calculateMove()
}
