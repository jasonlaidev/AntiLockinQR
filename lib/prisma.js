// Prisma client singleton for database connection
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis

// Create Prisma client instance
const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

// In development, reuse the same instance to avoid multiple connections
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma

