import { PrismaClient } from '@prisma/client'

/**
 * В Netlify Functions строка подключения приходит из Netlify Database
 * (NETLIFY_DB_URL), локально и на VPS — из DATABASE_URL.
 */
const url = process.env.DATABASE_URL ?? process.env.NETLIFY_DB_URL

export const prisma = new PrismaClient({
  log: ['warn', 'error'],
  ...(url ? { datasources: { db: { url } } } : {}),
})
