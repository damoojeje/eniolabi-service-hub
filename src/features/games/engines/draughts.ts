/**
 * Draughts (Checkers) Game Engine
 * Implements core game logic for Draughts/Checkers
 */

export type PieceType = 'normal' | 'king'
export type PlayerColor = 'black' | 'white'

export interface Position {
  row: number
  col: number
}

export interface Piece {
  id: string
  type: PieceType
  color: PlayerColor
  position: Position
}

export interface Move {
  from: Position
  to: Position
  captured?: Position[]
}

export interface BoardState {
  pieces: Piece[]
  currentPlayer: PlayerColor
  moveHistory: Move[]
  gameOver: boolean
  winner?: PlayerColor
}

export class DraughtsEngine {
  private readonly BOARD_SIZE = 8
  private boardState: BoardState

  constructor(initialState?: BoardState) {
    if (initialState) {
      this.boardState = initialState
    } else {
      this.boardState = this.initializeBoard()
    }
  }

  /**
   * Initialize a new game board with pieces in starting positions
   */
  private initializeBoard(): BoardState {
    const pieces: Piece[] = []
    let pieceId = 1

    // Black pieces (top 3 rows)
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < this.BOARD_SIZE; col++) {
        if ((row + col) % 2 === 1) {
          pieces.push({
            id: `black-${pieceId++}`,
            type: 'normal',
            color: 'black',
            position: { row, col }
          })
        }
      }
    }

    // White pieces (bottom 3 rows)
    pieceId = 1
    for (let row = this.BOARD_SIZE - 3; row < this.BOARD_SIZE; row++) {
      for (let col = 0; col < this.BOARD_SIZE; col++) {
        if ((row + col) % 2 === 1) {
          pieces.push({
            id: `white-${pieceId++}`,
            type: 'normal',
            color: 'white',
            position: { row, col }
          })
        }
      }
    }

    return {
      pieces,
      currentPlayer: 'black', // Black moves first
      moveHistory: [],
      gameOver: false
    }
  }

  /**
   * Get current board state
   */
  getBoardState(): BoardState {
    return { ...this.boardState }
  }

  /**
   * Get piece at a specific position
   */
  private getPieceAt(position: Position): Piece | null {
    return this.boardState.pieces.find(
      p => p.position.row === position.row && p.position.col === position.col
    ) || null
  }

  /**
   * Check if a position is valid on the board
   */
  private isValidPosition(position: Position): boolean {
    return (
      position.row >= 0 &&
      position.row < this.BOARD_SIZE &&
      position.col >= 0 &&
      position.col < this.BOARD_SIZE
    )
  }

  /**
   * Check if a position is on a playable square (dark squares only)
   */
  private isPlayableSquare(position: Position): boolean {
    return (position.row + position.col) % 2 === 1
  }

  /**
   * Get all valid moves for a piece
   */
  getValidMoves(piece: Piece): Move[] {
    const moves: Move[] = []
    const captures = this.getValidCaptures(piece)

    // If captures are available, only return captures (forced capture rule)
    if (captures.length > 0) {
      return captures
    }

    // Normal moves (diagonal)
    const directions = this.getMoveDirections(piece)

    for (const dir of directions) {
      const newPos: Position = {
        row: piece.position.row + dir.row,
        col: piece.position.col + dir.col
      }

      if (
        this.isValidPosition(newPos) &&
        this.isPlayableSquare(newPos) &&
        !this.getPieceAt(newPos)
      ) {
        moves.push({
          from: piece.position,
          to: newPos
        })
      }
    }

    return moves
  }

  /**
   * Get move directions based on piece type and color
   */
  private getMoveDirections(piece: Piece): Position[] {
    if (piece.type === 'king') {
      // Kings can move in all diagonal directions
      return [
        { row: -1, col: -1 },
        { row: -1, col: 1 },
        { row: 1, col: -1 },
        { row: 1, col: 1 }
      ]
    } else {
      // Normal pieces move forward only
      const forward = piece.color === 'black' ? 1 : -1
      return [
        { row: forward, col: -1 },
        { row: forward, col: 1 }
      ]
    }
  }

  /**
   * Get all valid captures for a piece (including multi-captures)
   */
  private getValidCaptures(piece: Piece, visited: Position[] = []): Move[] {
    const captures: Move[] = []
    const directions = piece.type === 'king'
      ? [{ row: -1, col: -1 }, { row: -1, col: 1 }, { row: 1, col: -1 }, { row: 1, col: 1 }]
      : this.getMoveDirections(piece)

    for (const dir of directions) {
      const jumpOver: Position = {
        row: piece.position.row + dir.row,
        col: piece.position.col + dir.col
      }

      const landOn: Position = {
        row: piece.position.row + dir.row * 2,
        col: piece.position.col + dir.col * 2
      }

      // Check if there's an opponent piece to jump over
      const targetPiece = this.getPieceAt(jumpOver)
      if (
        targetPiece &&
        targetPiece.color !== piece.color &&
        this.isValidPosition(landOn) &&
        this.isPlayableSquare(landOn) &&
        !this.getPieceAt(landOn) &&
        !visited.some(v => v.row === jumpOver.row && v.col === jumpOver.col)
      ) {
        const newVisited = [...visited, jumpOver]

        // Check for additional captures from the landing position
        const futurePiece = { ...piece, position: landOn }
        const additionalCaptures = this.getValidCaptures(futurePiece, newVisited)

        if (additionalCaptures.length > 0) {
          // Multi-capture
          for (const additionalMove of additionalCaptures) {
            captures.push({
              from: piece.position,
              to: additionalMove.to,
              captured: [jumpOver, ...(additionalMove.captured || [])]
            })
          }
        } else {
          // Single capture
          captures.push({
            from: piece.position,
            to: landOn,
            captured: [jumpOver]
          })
        }
      }
    }

    return captures
  }

  /**
   * Get all valid moves for the current player
   */
  getAllValidMoves(): Move[] {
    const currentPlayerPieces = this.boardState.pieces.filter(
      p => p.color === this.boardState.currentPlayer
    )

    const allMoves: Move[] = []
    const allCaptures: Move[] = []

    for (const piece of currentPlayerPieces) {
      const pieceMoves = this.getValidMoves(piece)
      for (const move of pieceMoves) {
        if (move.captured && move.captured.length > 0) {
          allCaptures.push(move)
        } else {
          allMoves.push(move)
        }
      }
    }

    // If any captures are available, only return captures (forced capture rule)
    return allCaptures.length > 0 ? allCaptures : allMoves
  }

  /**
   * Validate if a move is legal
   */
  isValidMove(move: Move): boolean {
    const piece = this.getPieceAt(move.from)
    if (!piece || piece.color !== this.boardState.currentPlayer) {
      return false
    }

    const validMoves = this.getValidMoves(piece)
    return validMoves.some(
      m =>
        m.from.row === move.from.row &&
        m.from.col === move.from.col &&
        m.to.row === move.to.row &&
        m.to.col === move.to.col
    )
  }

  /**
   * Make a move on the board
   */
  makeMove(move: Move): boolean {
    if (!this.isValidMove(move)) {
      return false
    }

    const piece = this.getPieceAt(move.from)
    if (!piece) {
      return false
    }

    // Update piece position
    piece.position = move.to

    // Check if piece should be crowned (reached opposite end)
    if (
      (piece.color === 'black' && move.to.row === this.BOARD_SIZE - 1) ||
      (piece.color === 'white' && move.to.row === 0)
    ) {
      piece.type = 'king'
    }

    // Remove captured pieces
    if (move.captured && move.captured.length > 0) {
      for (const capturedPos of move.captured) {
        const capturedPiece = this.getPieceAt(capturedPos)
        if (capturedPiece) {
          this.boardState.pieces = this.boardState.pieces.filter(
            p => p.id !== capturedPiece.id
          )
        }
      }
    }

    // Add move to history
    this.boardState.moveHistory.push(move)

    // Switch to next player
    this.boardState.currentPlayer =
      this.boardState.currentPlayer === 'black' ? 'white' : 'black'

    // Check for game over
    this.checkGameOver()

    return true
  }

  /**
   * Check if the game is over
   */
  private checkGameOver(): void {
    const blackPieces = this.boardState.pieces.filter(p => p.color === 'black')
    const whitePieces = this.boardState.pieces.filter(p => p.color === 'white')

    // Check if one player has no pieces left
    if (blackPieces.length === 0) {
      this.boardState.gameOver = true
      this.boardState.winner = 'white'
      return
    }

    if (whitePieces.length === 0) {
      this.boardState.gameOver = true
      this.boardState.winner = 'black'
      return
    }

    // Check if current player has no valid moves (stalemate)
    const validMoves = this.getAllValidMoves()
    if (validMoves.length === 0) {
      this.boardState.gameOver = true
      this.boardState.winner =
        this.boardState.currentPlayer === 'black' ? 'white' : 'black'
    }
  }

  /**
   * Get the current game status
   */
  getGameStatus(): {
    gameOver: boolean
    winner?: PlayerColor
    currentPlayer: PlayerColor
    validMovesCount: number
  } {
    return {
      gameOver: this.boardState.gameOver,
      winner: this.boardState.winner,
      currentPlayer: this.boardState.currentPlayer,
      validMovesCount: this.getAllValidMoves().length
    }
  }

  /**
   * Export board state for saving
   */
  exportState(): BoardState {
    return JSON.parse(JSON.stringify(this.boardState))
  }

  /**
   * Import board state from saved data
   */
  importState(state: BoardState): void {
    this.boardState = JSON.parse(JSON.stringify(state))
  }

  /**
   * Get pieces for a specific player
   */
  getPlayerPieces(color: PlayerColor): Piece[] {
    return this.boardState.pieces.filter(p => p.color === color)
  }

  /**
   * Get the piece count for each player
   */
  getPieceCounts(): { black: number; white: number } {
    return {
      black: this.boardState.pieces.filter(p => p.color === 'black').length,
      white: this.boardState.pieces.filter(p => p.color === 'white').length
    }
  }
}

// Export helper functions
export function createNewDraughtsGame(): BoardState {
  const engine = new DraughtsEngine()
  return engine.exportState()
}

export function validateDraughtsMove(
  boardState: BoardState,
  move: Move
): boolean {
  const engine = new DraughtsEngine(boardState)
  return engine.isValidMove(move)
}

export function makeDraughtsMove(
  boardState: BoardState,
  move: Move
): BoardState | null {
  const engine = new DraughtsEngine(boardState)
  const success = engine.makeMove(move)
  return success ? engine.exportState() : null
}
