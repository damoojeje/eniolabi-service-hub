#!/usr/bin/env node

// Load environment variables from secure file
require('dotenv').config({ path: './env.production.secure' })

const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
})

async function clearBrowserCache() {
  console.log('🧹 Clearing browser cache by updating all image URLs...\n')

  try {
    // Get all users with image URLs
    const users = await prisma.user.findMany({
      where: {
        image: {
          not: null
        }
      },
      select: {
        id: true,
        username: true,
        image: true
      }
    })

    console.log(`Found ${users.length} users with profile images:`)

    // Update each user's image URL with a new timestamp
    for (const user of users) {
      if (user.image) {
        // Remove existing timestamp if any
        const baseUrl = user.image.split('?')[0]
        const newUrl = `${baseUrl}?v=${Date.now()}`
        
        await prisma.user.update({
          where: { id: user.id },
          data: { image: newUrl }
        })

        console.log(`✅ Updated ${user.username}: ${newUrl}`)
      }
    }

    console.log('\n🎉 All image URLs have been updated with new timestamps!')
    console.log('This will force browsers to reload the images with the correct URLs.')

  } catch (error) {
    console.error('❌ Error updating image URLs:', error)
  } finally {
    await prisma.$disconnect()
  }
}

clearBrowserCache()
