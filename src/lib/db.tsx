import { PrismaClient } from '../generated/prisma'

// Singleton pattern to prevent multiple Prisma instances
// This is CRITICAL for performance - prevents connection pool exhaustion
const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined
}

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    })

// In development, save the instance to prevent hot reload from creating new connections
if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma
}
