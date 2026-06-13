/**
 * Complete Ludo Game Engine
 * Implements all standard Ludo rules and game mechanics
 */

export type LudoPlayerColor = 'red' | 'blue' | 'green' | 'yellow'

export interface LudoPiece {
  id: string
  color: LudoPlayerColor
  position: number // -1 = home, 0-51 = board, 52-56 = home stretch, 57 = finished
  inHome: boolean
  finished: boolean
}

export interface LudoPlayer {
  color: LudoPlayerColor
  pieces: LudoPiece[]
  hasWon: boolean
}

export interface LudoBoardState {
  players: LudoPlayer[]
  currentPlayerIndex: number
  diceRoll: number | null
  consecutiveSixes: number
  gameOver: boolean
  winner?: LudoPlayerColor
  lastMove?: {
    pieceId: string
    from: number
    to: number
    captured?: boolean
  }
}

export interface ValidMove {
  pieceId: string
  from: number
  to: number
  canCapture: boolean
}

// Board configuration
const BOARD_SIZE = 52
const HOME_STRETCH_SIZE = 5
const PIECES_PER_PLAYER = 4
const HOME_POSITION = -1
const FINISH_POSITION = 57

// Starting positions for each color on the main board (clockwise from red)
const STARTING_POSITIONS: Record<LudoPlayerColor, number> = {
  red: 1,
  green: 14,
  yellow: 27,
  blue: 40,
}

// Home stretch entry positions (where pieces leave main board for home stretch)
const HOME_STRETCH_ENTRY: Record<LudoPlayerColor, number> = {
  red: 51,
  green: 12,
  yellow: 25,
  blue: 38,
}

// Safe positions where pieces cannot be captured
const SAFE_POSITIONS = [1, 9, 14, 22, 27, 35, 40, 48]

export class LudoEngine {
  private boardState: LudoBoardState

  constructor(initialState?: LudoBoardState) {
    if (initialState) {
      this.boardState = JSON.parse(JSON.stringify(initialState))
    } else {
      this.boardState = this.initializeBoard()
    }
  }

  /**
   * Initialize a new Ludo game board
   */
  private initializeBoard(playerCount: number = 4): LudoBoardState {
    const colors: LudoPlayerColor[] = ['red', 'green', 'yellow', 'blue']
    const players: LudoPlayer[] = colors.slice(0, playerCount).map((color) => ({
      color,
      pieces: Array.from({ length: PIECES_PER_PLAYER }, (_, i) => ({
        id: `${color}-${i}`,
        color,
        position: HOME_POSITION,
        inHome: true,
        finished: false,
      })),
      hasWon: false,
    }))

    return {
      players,
      currentPlayerIndex: 0,
      diceRoll: null,
      consecutiveSixes: 0,
      gameOver: false,
    }
  }

  /**
   * Roll the dice
   */
  rollDice(): number {
    const roll = Math.floor(Math.random() * 6) + 1
    this.boardState.diceRoll = roll

    // Track consecutive sixes (3 sixes in a row = lose turn)
    if (roll === 6) {
      this.boardState.consecutiveSixes++
    } else {
      this.boardState.consecutiveSixes = 0
    }

    return roll
  }

  /**
   * Get current board state
   */
  getBoardState(): LudoBoardState {
    return JSON.parse(JSON.stringify(this.boardState))
  }

  /**
   * Export board state for saving
   */
  exportState(): LudoBoardState {
    return JSON.parse(JSON.stringify(this.boardState))
  }

  /**
   * Import board state from saved data
   */
  importState(state: LudoBoardState): void {
    this.boardState = JSON.parse(JSON.stringify(state))
  }

  /**
   * Get the current player
   */
  getCurrentPlayer(): LudoPlayer {
    return this.boardState.players[this.boardState.currentPlayerIndex]
  }

  /**
   * Convert board position to home stretch position
   */
  private boardToHomeStretch(boardPos: number, color: LudoPlayerColor): number {
    const entry = HOME_STRETCH_ENTRY[color]
    const start = STARTING_POSITIONS[color]

    // Calculate how far into home stretch
    let distanceFromStart: number
    if (boardPos >= start) {
      distanceFromStart = boardPos - start
    } else {
      distanceFromStart = BOARD_SIZE - start + boardPos
    }

    // If reached home stretch entry, calculate home stretch position
    if (distanceFromStart >= BOARD_SIZE - 1) {
      const homeStretchDistance = distanceFromStart - (BOARD_SIZE - 1)
      return 52 + homeStretchDistance
    }

    return boardPos
  }

  /**
   * Calculate the next position for a piece given a dice roll
   */
  private calculateNextPosition(piece: LudoPiece, roll: number): number {
    // Piece in home - can only enter with a 6
    if (piece.inHome) {
      if (roll === 6) {
        return STARTING_POSITIONS[piece.color]
      }
      return HOME_POSITION
    }

    // Piece finished - cannot move
    if (piece.finished) {
      return FINISH_POSITION
    }

    const currentPos = piece.position

    // Piece in home stretch
    if (currentPos >= 52 && currentPos < FINISH_POSITION) {
      const newPos = currentPos + roll
      // Can only finish with exact roll
      if (newPos === FINISH_POSITION) {
        return FINISH_POSITION
      } else if (newPos > FINISH_POSITION) {
        return currentPos // Stay in place
      }
      return newPos
    }

    // Piece on main board
    const startPos = STARTING_POSITIONS[piece.color]
    const homeEntry = HOME_STRETCH_ENTRY[piece.color]

    // Calculate distance from starting position
    let distanceFromStart: number
    if (currentPos >= startPos) {
      distanceFromStart = currentPos - startPos
    } else {
      distanceFromStart = BOARD_SIZE - startPos + currentPos
    }

    const newDistance = distanceFromStart + roll

    // Check if piece enters home stretch
    if (newDistance >= BOARD_SIZE - 1) {
      const overshot = newDistance - (BOARD_SIZE - 1)
      if (overshot <= HOME_STRETCH_SIZE) {
        return 52 + overshot
      } else {
        return currentPos // Can't move
      }
    }

    // Normal board movement (wrap around)
    const newPos = (currentPos + roll) % BOARD_SIZE
    return newPos
  }

  /**
   * Check if a position is safe from capture
   */
  private isSafePosition(position: number, color: LudoPlayerColor): boolean {
    // Home, home stretch, and finish are always safe
    if (position === HOME_POSITION || position >= 52) {
      return true
    }

    // Starting position is safe
    if (position === STARTING_POSITIONS[color]) {
      return true
    }

    // Designated safe squares
    return SAFE_POSITIONS.includes(position)
  }

  /**
   * Get piece at a specific position (excluding pieces from specified color)
   */
  private getPieceAtPosition(position: number, excludeColor?: LudoPlayerColor): LudoPiece | null {
    for (const player of this.boardState.players) {
      if (excludeColor && player.color === excludeColor) continue

      for (const piece of player.pieces) {
        if (piece.position === position && !piece.inHome && !piece.finished) {
          return piece
        }
      }
    }
    return null
  }

  /**
   * Get all valid moves for current player
   */
  getValidMoves(): ValidMove[] {
    const currentPlayer = this.getCurrentPlayer()
    const roll = this.boardState.diceRoll

    if (!roll) return []

    // 3 consecutive sixes = lose turn
    if (this.boardState.consecutiveSixes >= 3) {
      return []
    }

    const validMoves: ValidMove[] = []

    for (const piece of currentPlayer.pieces) {
      // Skip finished pieces
      if (piece.finished) continue

      // Piece in home - need a 6 to enter
      if (piece.inHome) {
        if (roll === 6) {
          const startPos = STARTING_POSITIONS[piece.color]
          const existingPiece = this.getPieceAtPosition(startPos, piece.color)

          // Check if own piece is blocking (can't stack more than 2)
          const ownPiecesAtStart = currentPlayer.pieces.filter(
            (p) => p.position === startPos && !p.inHome && !p.finished
          ).length

          if (ownPiecesAtStart < 2) {
            validMoves.push({
              pieceId: piece.id,
              from: piece.position,
              to: startPos,
              canCapture: !!existingPiece && existingPiece.color !== piece.color,
            })
          }
        }
        continue
      }

      // Calculate next position
      const nextPos = this.calculateNextPosition(piece, roll)

      // Invalid move (can't move)
      if (nextPos === piece.position) continue

      // Check if move is valid
      const existingPiece = this.getPieceAtPosition(nextPos, piece.color)
      const isSafe = this.isSafePosition(nextPos, piece.color)

      // Can't land on own piece if position is in home stretch
      if (nextPos >= 52 && existingPiece && existingPiece.color === piece.color) {
        continue
      }

      // Can capture if not on safe square
      const canCapture = !!existingPiece && !isSafe && existingPiece.color !== piece.color

      validMoves.push({
        pieceId: piece.id,
        from: piece.position,
        to: nextPos,
        canCapture,
      })
    }

    return validMoves
  }

  /**
   * Check if current player has any valid moves
   */
  hasValidMoves(): boolean {
    return this.getValidMoves().length > 0
  }

  /**
   * Make a move
   */
  makeMove(pieceId: string): boolean {
    const currentPlayer = this.getCurrentPlayer()
    const piece = currentPlayer.pieces.find((p) => p.id === pieceId)

    if (!piece) return false

    const validMoves = this.getValidMoves()
    const move = validMoves.find((m) => m.pieceId === pieceId)

    if (!move) return false

    const roll = this.boardState.diceRoll!
    const nextPos = move.to

    // Handle capture
    let captured = false
    if (move.canCapture) {
      const capturedPiece = this.getPieceAtPosition(nextPos, piece.color)
      if (capturedPiece) {
        capturedPiece.position = HOME_POSITION
        capturedPiece.inHome = true
        captured = true
      }
    }

    // Move the piece
    const oldPosition = piece.position
    piece.position = nextPos

    // Update piece status
    if (piece.inHome && nextPos !== HOME_POSITION) {
      piece.inHome = false
    }

    if (nextPos === FINISH_POSITION) {
      piece.finished = true
    }

    // Record the move
    this.boardState.lastMove = {
      pieceId,
      from: oldPosition,
      to: nextPos,
      captured,
    }

    // Check if player won
    const finishedPieces = currentPlayer.pieces.filter((p) => p.finished).length
    if (finishedPieces === PIECES_PER_PLAYER) {
      currentPlayer.hasWon = true
      this.checkGameOver()
    }

    // Next turn logic
    // Roll 6 or captured = get another turn
    if (roll !== 6 && !captured) {
      this.nextTurn()
    } else {
      // Reset dice but keep same player
      this.boardState.diceRoll = null
    }

    return true
  }

  /**
   * Move to next player's turn
   */
  private nextTurn(): void {
    this.boardState.diceRoll = null
    this.boardState.consecutiveSixes = 0

    // Find next player who hasn't won
    let nextIndex = (this.boardState.currentPlayerIndex + 1) % this.boardState.players.length
    let attempts = 0

    while (this.boardState.players[nextIndex].hasWon && attempts < this.boardState.players.length) {
      nextIndex = (nextIndex + 1) % this.boardState.players.length
      attempts++
    }

    this.boardState.currentPlayerIndex = nextIndex
  }

  /**
   * Skip current player's turn
   */
  skipTurn(): void {
    this.nextTurn()
  }

  /**
   * Check if game is over
   */
  private checkGameOver(): void {
    const playersWon = this.boardState.players.filter((p) => p.hasWon).length
    const activePlayers = this.boardState.players.length

    // Game over when all but one player has won (or all have won)
    if (playersWon >= activePlayers - 1) {
      this.boardState.gameOver = true
      const winner = this.boardState.players.find((p) => p.hasWon)
      if (winner) {
        this.boardState.winner = winner.color
      }
    }
  }

  /**
   * Get game statistics
   */
  getGameStats() {
    return this.boardState.players.map((player) => {
      const piecesInHome = player.pieces.filter((p) => p.inHome).length
      const piecesOnBoard = player.pieces.filter((p) => !p.inHome && !p.finished).length
      const piecesFinished = player.pieces.filter((p) => p.finished).length

      // Calculate progress (0-100%)
      let totalProgress = 0
      player.pieces.forEach((piece) => {
        if (piece.finished) {
          totalProgress += 100
        } else if (!piece.inHome) {
          const start = STARTING_POSITIONS[piece.color]
          let distanceFromStart: number
          if (piece.position >= start) {
            distanceFromStart = piece.position - start
          } else {
            distanceFromStart = BOARD_SIZE - start + piece.position
          }
          // Approximate progress percentage
          totalProgress += (distanceFromStart / (BOARD_SIZE + HOME_STRETCH_SIZE)) * 100
        }
      })

      return {
        color: player.color,
        piecesInHome,
        piecesOnBoard,
        piecesFinished,
        hasWon: player.hasWon,
        progress: Math.round(totalProgress / PIECES_PER_PLAYER),
      }
    })
  }
}

// Export helper functions
export function createNewLudoGame(playerCount: number = 4): LudoBoardState {
  const colors: LudoPlayerColor[] = ['red', 'green', 'yellow', 'blue']
  const players: LudoPlayer[] = colors.slice(0, playerCount).map((color) => ({
    color,
    pieces: Array.from({ length: PIECES_PER_PLAYER }, (_, i) => ({
      id: `${color}-${i}`,
      color,
      position: HOME_POSITION,
      inHome: true,
      finished: false,
    })),
    hasWon: false,
  }))

  return {
    players,
    currentPlayerIndex: 0,
    diceRoll: null,
    consecutiveSixes: 0,
    gameOver: false,
  }
}

// Export constants for UI
export const LUDO_CONSTANTS = {
  BOARD_SIZE,
  HOME_STRETCH_SIZE,
  PIECES_PER_PLAYER,
  STARTING_POSITIONS,
  HOME_STRETCH_ENTRY,
  SAFE_POSITIONS,
  HOME_POSITION,
  FINISH_POSITION,
}
