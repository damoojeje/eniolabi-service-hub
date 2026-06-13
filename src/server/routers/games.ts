import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '../trpc'
import {
  errors,
  errorHelpers,
  commonSchemas
} from '@/shared'
import { GameType, GameStatus, GamePlayerStatus, AIDifficulty } from '@prisma/client'
import { calculateDraughtsAIMove } from '@/features/games/engines/draughts-ai'
import { calculateLudoAIMove } from '@/features/games/engines/ludo-ai'
import { DraughtsEngine, PlayerColor as DraughtsPlayerColor } from '@/features/games/engines/draughts'
import { LudoEngine, LudoPlayerColor } from '@/features/games/engines/ludo'
import { AI_SYSTEM_USER_ID } from '@/lib/constants'

// Input validation schemas
const createGameSchema = z.object({
  type: z.nativeEnum(GameType),
  settings: z.record(z.any()).optional(),
  vsComputer: z.boolean().optional().default(false),
  aiDifficulty: z.nativeEnum(AIDifficulty).optional().default(AIDifficulty.MEDIUM),
})

const joinGameSchema = z.object({
  gameId: z.string(),
  playerNumber: z.number().min(1).max(4),
  color: z.string().optional(),
})

const makeMoveSchema = z.object({
  gameId: z.string(),
  moveData: z.any(),
  boardState: z.any(),
})

const updateGameStatusSchema = z.object({
  gameId: z.string(),
  status: z.nativeEnum(GameStatus),
  winnerId: z.string().optional(),
})

/**
 * Helper function to process AI move
 */
async function processAIMove(
  ctx: any,
  gameId: string,
  aiPlayer: any,
  boardState: any,
  gameType: GameType
): Promise<any> {
  // Calculate AI move based on game type
  let aiMove: any = null

  if (gameType === GameType.DRAUGHTS) {
    const engine = new DraughtsEngine(boardState)
    const aiColor: DraughtsPlayerColor = (aiPlayer.color as 'black' | 'white')
    aiMove = calculateDraughtsAIMove(
      boardState,
      aiPlayer.aiDifficulty || AIDifficulty.MEDIUM,
      aiColor
    )

    if (aiMove) {
      // Apply move to engine
      engine.makeMove(aiMove)
      boardState = engine.exportState()
    }
  } else if (gameType === GameType.LUDO) {
    // Ludo AI processing
    const engine = new LudoEngine(boardState)
    const diceRoll = engine.rollDice()
    const aiColor: LudoPlayerColor = aiPlayer.color as LudoPlayerColor

    const aiMoveId = calculateLudoAIMove(
      boardState,
      aiPlayer.aiDifficulty || AIDifficulty.MEDIUM,
      aiColor,
      diceRoll
    )

    if (aiMoveId) {
      // Apply move to engine
      engine.makeMove(aiMoveId)
      boardState = engine.exportState()
      aiMove = { pieceId: aiMoveId, roll: diceRoll }
    } else {
      // No valid moves - skip turn
      engine.skipTurn()
      boardState = engine.exportState()
      aiMove = { skipped: true, roll: diceRoll }
    }
  }

  if (!aiMove && gameType === GameType.DRAUGHTS) {
    // No valid moves - AI loses
    return null
  }

  // Get the next move number
  const lastMove = await ctx.db.gameMove.findFirst({
    where: { gameId },
    orderBy: { moveNumber: 'desc' }
  })
  const moveNumber = lastMove ? lastMove.moveNumber + 1 : 1

  // Create the AI move record - serialize objects to ensure they're plain JSON
  await ctx.db.gameMove.create({
    data: {
      gameId,
      userId: aiPlayer.userId,
      moveNumber,
      moveData: JSON.parse(JSON.stringify(aiMove || {})),
      boardState: JSON.parse(JSON.stringify(boardState)),
    }
  })

  // Determine next player (back to human or another AI)
  const game = await ctx.db.game.findUnique({
    where: { id: gameId },
    include: { players: true }
  })

  if (!game) return null

  const currentPlayerIndex = game.players.findIndex(p => p.id === aiPlayer.id)
  const activePlayers = game.players.filter(p => p.status === GamePlayerStatus.ACTIVE)
  const nextPlayerIndex = (currentPlayerIndex + 1) % activePlayers.length
  const nextPlayer = activePlayers[nextPlayerIndex]

  // Update game state - serialize boardState to ensure it's plain JSON
  const serializedBoardState = JSON.parse(JSON.stringify(boardState))

  await ctx.db.game.update({
    where: { id: gameId },
    data: {
      boardState: serializedBoardState,
      currentTurn: nextPlayer.userId,
      updatedAt: new Date(),
    }
  })

  return { boardState: serializedBoardState, nextPlayer }
}

export const gamesRouter = createTRPCRouter({
  // Get all available games (lobby view)
  getGames: protectedProcedure
    .input(z.object({
      type: z.nativeEnum(GameType).optional(),
      status: z.nativeEnum(GameStatus).optional(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }).optional().default({}))
    .query(async ({ ctx, input = {} }) => {
      const { type, status, limit, offset } = input

      const where: any = {}

      if (type) {
        where.type = type
      }

      if (status) {
        where.status = status
      } else {
        // Default to showing only waiting and in-progress games
        where.status = {
          in: [GameStatus.WAITING, GameStatus.IN_PROGRESS]
        }
      }

      const [games, total] = await Promise.all([
        ctx.db.game.findMany({
          where,
          orderBy: [
            { status: 'asc' }, // WAITING first, then IN_PROGRESS
            { createdAt: 'desc' }
          ],
          take: limit,
          skip: offset,
          select: {
            id: true,
            type: true,
            status: true,
            currentTurn: true,
            startedAt: true,
            createdAt: true,
            players: {
              select: {
                id: true,
                userId: true,
                playerNumber: true,
                color: true,
                status: true,
                isAI: true,
                aiDifficulty: true,
                user: {
                  select: {
                    id: true,
                    username: true,
                    name: true,
                    image: true,
                  }
                }
              },
              orderBy: {
                playerNumber: 'asc'
              }
            }
          }
        }),
        ctx.db.game.count({ where })
      ])

      return {
        games,
        total,
        hasMore: offset + limit < total
      }
    }),

  // Get single game by ID with full details
  getGame: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const game = await ctx.db.game.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          type: true,
          status: true,
          currentTurn: true,
          boardState: true,
          settings: true,
          startedAt: true,
          completedAt: true,
          createdAt: true,
          updatedAt: true,
          players: {
            select: {
              id: true,
              userId: true,
              playerNumber: true,
              color: true,
              status: true,
              score: true,
              isAI: true,
              aiDifficulty: true,
              joinedAt: true,
              leftAt: true,
              user: {
                select: {
                  id: true,
                  username: true,
                  name: true,
                  image: true,
                }
              }
            },
            orderBy: {
              playerNumber: 'asc'
            }
          },
          moves: {
            select: {
              id: true,
              userId: true,
              moveNumber: true,
              moveData: true,
              timestamp: true,
            },
            orderBy: {
              moveNumber: 'desc'
            },
            take: 10 // Last 10 moves
          }
        }
      })

      if (!game) {
        throw errors.notFound('Game not found')
      }

      return game
    }),

  // Get current user's games
  getMyGames: protectedProcedure
    .input(z.object({
      status: z.nativeEnum(GameStatus).optional(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }).optional().default({}))
    .query(async ({ ctx, input = {} }) => {
      const { status, limit, offset } = input

      const where: any = {
        players: {
          some: {
            userId: ctx.session.user.id
          }
        }
      }

      if (status) {
        where.status = status
      }

      const [games, total] = await Promise.all([
        ctx.db.game.findMany({
          where,
          orderBy: [
            { updatedAt: 'desc' }
          ],
          take: limit,
          skip: offset,
          select: {
            id: true,
            type: true,
            status: true,
            currentTurn: true,
            startedAt: true,
            completedAt: true,
            createdAt: true,
            updatedAt: true,
            players: {
              select: {
                id: true,
                userId: true,
                playerNumber: true,
                color: true,
                status: true,
                score: true,
                isAI: true,
                aiDifficulty: true,
                user: {
                  select: {
                    id: true,
                    username: true,
                    name: true,
                    image: true,
                  }
                }
              },
              orderBy: {
                playerNumber: 'asc'
              }
            }
          }
        }),
        ctx.db.game.count({ where })
      ])

      return {
        games,
        total,
        hasMore: offset + limit < total
      }
    }),

  // Create a new game
  createGame: protectedProcedure
    .input(createGameSchema)
    .mutation(async ({ ctx, input }) => {
      // Initialize board state based on game type
      let boardState: any
      let gameStatus = GameStatus.WAITING
      let startedAt: Date | undefined = undefined

      if (input.type === GameType.DRAUGHTS) {
        const engine = new DraughtsEngine()
        boardState = engine.exportState()
      } else {
        const engine = new LudoEngine()
        boardState = engine.exportState()
      }

      // If playing vs computer, game starts immediately
      if (input.vsComputer) {
        gameStatus = GameStatus.IN_PROGRESS
        startedAt = new Date()
      }

      // Prepare players to create
      const playersToCreate: any[] = [
        {
          userId: ctx.session.user.id,
          playerNumber: 1,
          color: input.type === GameType.DRAUGHTS ? 'black' : 'red',
          status: input.vsComputer ? GamePlayerStatus.ACTIVE : GamePlayerStatus.WAITING,
          isAI: false,
        }
      ]

      // Add AI player if playing vs computer
      if (input.vsComputer) {
        playersToCreate.push({
          userId: AI_SYSTEM_USER_ID, // Use dedicated AI system user
          playerNumber: 2,
          color: input.type === GameType.DRAUGHTS ? 'white' : 'blue',
          status: GamePlayerStatus.ACTIVE,
          isAI: true,
          aiDifficulty: input.aiDifficulty || AIDifficulty.MEDIUM,
        })
      }

      const game = await ctx.db.game.create({
        data: {
          type: input.type,
          status: gameStatus,
          boardState,
          settings: {
            ...input.settings,
            vsComputer: input.vsComputer,
            aiDifficulty: input.aiDifficulty
          },
          startedAt,
          currentTurn: input.vsComputer ? ctx.session.user.id : undefined,
          players: {
            create: playersToCreate
          }
        },
        select: {
          id: true,
          type: true,
          status: true,
          boardState: true,
          settings: true,
          createdAt: true,
          players: {
            select: {
              id: true,
              userId: true,
              playerNumber: true,
              color: true,
              status: true,
              isAI: true,
              aiDifficulty: true,
              user: {
                select: {
                  id: true,
                  username: true,
                  name: true,
                  image: true,
                }
              }
            }
          }
        }
      })

      return game
    }),

  // Join an existing game
  joinGame: protectedProcedure
    .input(joinGameSchema)
    .mutation(async ({ ctx, input }) => {
      // Check if game exists and is waiting for players
      const game = await ctx.db.game.findUnique({
        where: { id: input.gameId },
        include: {
          players: true
        }
      })

      if (!game) {
        throw errors.notFound('Game not found')
      }

      if (game.status !== GameStatus.WAITING) {
        throw errors.badRequest('Game is not accepting new players')
      }

      // Check if player is already in the game
      const existingPlayer = game.players.find(p => p.userId === ctx.session.user.id)
      if (existingPlayer) {
        throw errors.badRequest('You are already in this game')
      }

      // Check if player number is available
      const playerNumberTaken = game.players.find(p => p.playerNumber === input.playerNumber)
      if (playerNumberTaken) {
        throw errors.badRequest('Player number is already taken')
      }

      // Determine max players based on game type
      const maxPlayers = game.type === GameType.DRAUGHTS ? 2 : 4
      if (game.players.length >= maxPlayers) {
        throw errors.badRequest('Game is full')
      }

      // Add player to game
      const player = await ctx.db.gamePlayer.create({
        data: {
          gameId: input.gameId,
          userId: ctx.session.user.id,
          playerNumber: input.playerNumber,
          color: input.color || (game.type === GameType.DRAUGHTS ? 'white' : ['blue', 'green', 'yellow'][input.playerNumber - 2]),
          status: GamePlayerStatus.WAITING,
        },
        select: {
          id: true,
          userId: true,
          playerNumber: true,
          color: true,
          status: true,
          user: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
            }
          }
        }
      })

      // If game is now full, start the game
      const updatedPlayerCount = game.players.length + 1
      if ((game.type === GameType.DRAUGHTS && updatedPlayerCount === 2) ||
          (game.type === GameType.LUDO && updatedPlayerCount >= 2)) {
        await ctx.db.game.update({
          where: { id: input.gameId },
          data: {
            status: GameStatus.IN_PROGRESS,
            startedAt: new Date(),
            currentTurn: game.players[0].userId, // First player starts
          }
        })

        // Update all players to ACTIVE status
        await ctx.db.gamePlayer.updateMany({
          where: { gameId: input.gameId },
          data: { status: GamePlayerStatus.ACTIVE }
        })
      }

      return player
    }),

  // Leave a game
  leaveGame: protectedProcedure
    .input(z.object({ gameId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const player = await ctx.db.gamePlayer.findFirst({
        where: {
          gameId: input.gameId,
          userId: ctx.session.user.id,
        },
        include: {
          game: {
            include: {
              players: true
            }
          }
        }
      })

      if (!player) {
        throw errors.notFound('You are not in this game')
      }

      const game = player.game

      // If game is in progress, mark player as disconnected
      if (game.status === GameStatus.IN_PROGRESS) {
        await ctx.db.gamePlayer.update({
          where: { id: player.id },
          data: {
            status: GamePlayerStatus.DISCONNECTED,
            leftAt: new Date(),
          }
        })

        // Check if all other players are also disconnected
        const activePlayers = game.players.filter(p =>
          p.id !== player.id && p.status !== GamePlayerStatus.DISCONNECTED
        )

        if (activePlayers.length === 0) {
          // Abandon the game if no active players remain
          await ctx.db.game.update({
            where: { id: input.gameId },
            data: {
              status: GameStatus.ABANDONED,
              completedAt: new Date(),
            }
          })
        }
      } else {
        // If game is waiting, remove player completely
        await ctx.db.gamePlayer.delete({
          where: { id: player.id }
        })

        // If no players remain, delete the game
        const remainingPlayers = await ctx.db.gamePlayer.count({
          where: { gameId: input.gameId }
        })

        if (remainingPlayers === 0) {
          await ctx.db.game.delete({
            where: { id: input.gameId }
          })
        }
      }

      return { success: true }
    }),

  // Make a move
  makeMove: protectedProcedure
    .input(makeMoveSchema)
    .mutation(async ({ ctx, input }) => {
      const game = await ctx.db.game.findUnique({
        where: { id: input.gameId },
        include: {
          players: true,
          moves: {
            orderBy: { moveNumber: 'desc' },
            take: 1
          }
        }
      })

      if (!game) {
        throw errors.notFound('Game not found')
      }

      if (game.status !== GameStatus.IN_PROGRESS) {
        throw errors.badRequest('Game is not in progress')
      }

      // Verify it's the player's turn
      if (game.currentTurn !== ctx.session.user.id) {
        throw errors.forbidden('It is not your turn')
      }

      // Get the next move number
      const moveNumber = game.moves.length > 0 ? game.moves[0].moveNumber + 1 : 1

      // Create the move
      const move = await ctx.db.gameMove.create({
        data: {
          gameId: input.gameId,
          userId: ctx.session.user.id,
          moveNumber,
          moveData: input.moveData,
          boardState: input.boardState,
        }
      })

      // Determine next player
      const currentPlayerIndex = game.players.findIndex(p => p.userId === ctx.session.user.id)
      const activePlayers = game.players.filter(p => p.status === GamePlayerStatus.ACTIVE)
      const nextPlayerIndex = (currentPlayerIndex + 1) % activePlayers.length
      const nextPlayer = activePlayers[nextPlayerIndex]

      // Update game state
      await ctx.db.game.update({
        where: { id: input.gameId },
        data: {
          boardState: input.boardState,
          currentTurn: nextPlayer.userId,
          updatedAt: new Date(),
        }
      })

      // Check if next player is AI and process their move
      if (nextPlayer.isAI) {
        // Small delay for better UX (makes AI feel more natural)
        await new Promise(resolve => setTimeout(resolve, 500))

        await processAIMove(
          ctx,
          input.gameId,
          nextPlayer,
          input.boardState,
          game.type
        )
      }

      return move
    }),

  // Update game status (complete, abandon, etc.)
  updateGameStatus: protectedProcedure
    .input(updateGameStatusSchema)
    .mutation(async ({ ctx, input }) => {
      const game = await ctx.db.game.findUnique({
        where: { id: input.gameId },
        include: {
          players: true
        }
      })

      if (!game) {
        throw errors.notFound('Game not found')
      }

      // Verify user is in the game
      const player = game.players.find(p => p.userId === ctx.session.user.id)
      if (!player) {
        throw errors.forbidden('You are not in this game')
      }

      const updateData: any = {
        status: input.status,
        updatedAt: new Date(),
      }

      if (input.status === GameStatus.COMPLETED || input.status === GameStatus.ABANDONED) {
        updateData.completedAt = new Date()
      }

      // Update game
      await ctx.db.game.update({
        where: { id: input.gameId },
        data: updateData
      })

      // If game is completed and there's a winner, update player statuses
      if (input.status === GameStatus.COMPLETED && input.winnerId) {
        await ctx.db.gamePlayer.updateMany({
          where: {
            gameId: input.gameId,
            userId: input.winnerId,
          },
          data: {
            status: GamePlayerStatus.WINNER,
            score: { increment: 1 },
          }
        })

        await ctx.db.gamePlayer.updateMany({
          where: {
            gameId: input.gameId,
            userId: { not: input.winnerId },
          },
          data: {
            status: GamePlayerStatus.LOSER,
          }
        })
      }

      return { success: true }
    }),

  // Delete a game
  deleteGame: protectedProcedure
    .input(z.object({ gameId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Find the game with its players
      const game = await ctx.db.game.findUnique({
        where: { id: input.gameId },
        include: {
          players: true
        }
      })

      if (!game) {
        throw errors.notFound('Game not found')
      }

      // Verify user is a participant in the game
      const isParticipant = game.players.some(p => p.userId === ctx.session.user.id)
      if (!isParticipant) {
        throw errors.forbidden('You are not a participant in this game')
      }

      // Allow deletion of:
      // 1. Completed or abandoned games
      // 2. In-progress games where all opponents are AI
      const isFinished = game.status === GameStatus.COMPLETED || game.status === GameStatus.ABANDONED
      const allOpponentsAreAI = game.players
        .filter(p => p.userId !== ctx.session.user.id)
        .every(p => p.isAI)

      if (!isFinished && !allOpponentsAreAI) {
        throw errors.badRequest('Can only delete finished games or games against AI opponents')
      }

      // Delete the game (Prisma cascade will delete related records)
      await ctx.db.game.delete({
        where: { id: input.gameId }
      })

      return { success: true }
    }),

  // Get game statistics for current user
  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      const [totalGames, gamesWon, gamesLost, gamesInProgress, gamesByType] = await Promise.all([
        ctx.db.gamePlayer.count({
          where: { userId: ctx.session.user.id }
        }),
        ctx.db.gamePlayer.count({
          where: {
            userId: ctx.session.user.id,
            status: GamePlayerStatus.WINNER,
          }
        }),
        ctx.db.gamePlayer.count({
          where: {
            userId: ctx.session.user.id,
            status: GamePlayerStatus.LOSER,
          }
        }),
        ctx.db.gamePlayer.count({
          where: {
            userId: ctx.session.user.id,
            status: GamePlayerStatus.ACTIVE,
          }
        }),
        ctx.db.gamePlayer.groupBy({
          by: ['game'],
          where: { userId: ctx.session.user.id },
          _count: true,
        })
      ])

      // Calculate win rate
      const totalCompleted = gamesWon + gamesLost
      const winRate = totalCompleted > 0 ? (gamesWon / totalCompleted) * 100 : 0

      return {
        totalGames,
        gamesWon,
        gamesLost,
        gamesInProgress,
        winRate: Math.round(winRate * 10) / 10, // Round to 1 decimal
      }
    }),
})
