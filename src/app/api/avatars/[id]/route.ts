import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// DELETE - Remove an avatar
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get the avatar to verify ownership
    const avatar = await db.userAvatar.findUnique({
      where: { id: params.id }
    })

    if (!avatar) {
      return NextResponse.json(
        { error: 'Avatar not found' },
        { status: 404 }
      )
    }

    if (avatar.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Not your avatar' },
        { status: 403 }
      )
    }

    // Delete the file from disk
    const baseUploadDir = process.env.UPLOAD_DIR || join(process.cwd(), 'public', 'uploads')
    const filepath = join(baseUploadDir, 'avatars', avatar.filename)

    if (existsSync(filepath)) {
      await unlink(filepath)
      console.log('✅ Deleted avatar file:', filepath)
    }

    // If this was the active avatar, we need to handle that
    const wasActive = avatar.isActive

    // Delete from database
    await db.userAvatar.delete({
      where: { id: params.id }
    })

    // If it was active, set another avatar as active or clear user's image
    if (wasActive) {
      // Try to activate the most recent remaining avatar
      const remainingAvatars = await db.userAvatar.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
        take: 1
      })

      if (remainingAvatars.length > 0) {
        // Activate the most recent avatar
        await db.userAvatar.update({
          where: { id: remainingAvatars[0].id },
          data: { isActive: true }
        })

        // Update user's image field
        await db.user.update({
          where: { id: session.user.id },
          data: { image: remainingAvatars[0].url }
        })
      } else {
        // No more avatars, clear user's image
        await db.user.update({
          where: { id: session.user.id },
          data: { image: null }
        })
      }
    }

    // Get remaining count
    const remainingCount = await db.userAvatar.count({
      where: { userId: session.user.id }
    })

    return NextResponse.json({
      success: true,
      message: 'Avatar deleted successfully',
      remaining: 5 - remainingCount
    })

  } catch (error) {
    console.error('Failed to delete avatar:', error)
    return NextResponse.json(
      { error: 'Failed to delete avatar' },
      { status: 500 }
    )
  }
}
