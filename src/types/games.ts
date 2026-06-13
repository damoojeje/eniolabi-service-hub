/**
 * Game Types for Client Components
 * Re-exported from Prisma to avoid client-side imports
 */

// Game types enum
export enum GameType {
  DRAUGHTS = 'DRAUGHTS',
  LUDO = 'LUDO',
}

// Game status enum
export enum GameStatus {
  WAITING = 'WAITING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  ABANDONED = 'ABANDONED',
}

// Game player status enum
export enum GamePlayerStatus {
  WAITING = 'WAITING',
  ACTIVE = 'ACTIVE',
  WINNER = 'WINNER',
  LOSER = 'LOSER',
  DRAW = 'DRAW',
  DISCONNECTED = 'DISCONNECTED',
}

// AI difficulty enum
export enum AIDifficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}
