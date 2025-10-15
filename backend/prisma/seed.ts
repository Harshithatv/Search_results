import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'caroline@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Caroline Dribsson',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        status: 'Unactivated',
        lastActive: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
      },
    }),
    prisma.user.create({
      data: {
        email: 'adam@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Adam Cadribean',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        status: 'Active',
        lastActive: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
      },
    }),
    prisma.user.create({
      data: {
        email: 'margareth@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Margareth Cendribgssen',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        status: 'Active',
        lastActive: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
      },
    }),
    prisma.user.create({
      data: {
        email: 'john@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'John Smith',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        status: 'Active',
        lastActive: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      },
    }),
    prisma.user.create({
      data: {
        email: 'jane@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Jane Doe',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
        status: 'Active',
        lastActive: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      },
    }),
  ])

  // Create files
  const files = await Promise.all([
    prisma.file.create({
      data: {
        name: 'final_dribbble_presentation.jpg',
        type: 'image/jpeg',
        size: 2048000,
        path: '/uploads/final_dribbble_presentation.jpg',
        folder: 'Presentations',
        uploadedBy: users[0].id,
        uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.file.create({
      data: {
        name: 'dribbble_design_system.pdf',
        type: 'application/pdf',
        size: 5120000,
        path: '/uploads/dribbble_design_system.pdf',
        folder: 'Design',
        uploadedBy: users[1].id,
        uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.file.create({
      data: {
        name: 'search_animation.mov',
        type: 'video/quicktime',
        size: 25600000,
        path: '/uploads/search_animation.mov',
        folder: 'Videos',
        uploadedBy: users[2].id,
        uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.file.create({
      data: {
        name: 'dribbble_icons.svg',
        type: 'image/svg+xml',
        size: 128000,
        path: '/uploads/dribbble_icons.svg',
        folder: 'Assets',
        uploadedBy: users[0].id,
        uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.file.create({
      data: {
        name: 'user_research_dribbble.docx',
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        size: 1024000,
        path: '/uploads/user_research_dribbble.docx',
        folder: 'Research',
        uploadedBy: users[3].id,
        uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.file.create({
      data: {
        name: 'dribbble_style_guide.fig',
        type: 'application/figma',
        size: 4096000,
        path: '/uploads/dribbble_style_guide.fig',
        folder: 'Design',
        uploadedBy: users[4].id,
        uploadedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      },
    }),
  ])

  console.log('Seed data created successfully!')
  console.log(`Created ${users.length} users and ${files.length} files`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
