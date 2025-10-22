import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// POST - Select/activate an avatar
export async function POST(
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

    // Deactivate all user's avatars
    await db.userAvatar.updateMany({
      where: { userId: session.user.id },
      data: { isActive: false }
    })

    // Activate the selected avatar
    await db.userAvatar.update({
      where: { id: params.id },
      data: { isActive: true }
    })

    // Update user's image field
    await db.user.update({
      where: { id: session.user.id },
      data: { image: avatar.url }
    })

    return NextResponse.json({
      success: true,
      message: 'Avatar activated successfully',
      avatar: {
        id: avatar.id,
        url: avatar.url,
        isActive: true
      }
    })

  } catch (error) {
    console.error('Failed to select avatar:', error)
    return NextResponse.json(
      { error: 'Failed to select avatar' },
      { status: 500 }
    )
  }
}
