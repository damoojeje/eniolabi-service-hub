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

async function fixImageUrls() {
  console.log('🔧 Fixing image URLs in database...\n')

  try {
    // Find all users with localhost URLs
    const usersWithLocalhostUrls = await prisma.user.findMany({
      where: {
        image: {
          contains: 'localhost:3003'
        }
      },
      select: {
        id: true,
        username: true,
        image: true
      }
    })

    console.log(`Found ${usersWithLocalhostUrls.length} users with localhost URLs:`)
    usersWithLocalhostUrls.forEach(user => {
      console.log(`  - ${user.username}: ${user.image}`)
    })

    if (usersWithLocalhostUrls.length === 0) {
      console.log('✅ No localhost URLs found in database')
      return
    }

    // Update each user's image URL
    for (const user of usersWithLocalhostUrls) {
      const newUrl = user.image.replace('http://localhost:3003', 'https://eniolabi.com')
      
      await prisma.user.update({
        where: { id: user.id },
        data: { image: newUrl }
      })

      console.log(`✅ Updated ${user.username}: ${newUrl}`)
    }

    console.log('\n🎉 All image URLs have been fixed!')
    console.log('Users should now see their profile pictures correctly on production.')

  } catch (error) {
    console.error('❌ Error fixing image URLs:', error)
  } finally {
    await prisma.$disconnect()
  }
}

fixImageUrls()
