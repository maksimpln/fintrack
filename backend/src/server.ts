import { createApp } from './app.js'
import { env } from './lib/env.js'
import { prisma } from './lib/prisma.js'

const app = createApp()

// в контейнере хостинга порт должен слушать все интерфейсы, локально — только loopback
const host = process.env.HOST ?? (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1')
const server = app.listen(env.port, host, () => {
  console.log(`API FinTrack: http://${host}:${env.port}/api/v1/health`)
})

async function shutdown(signal: string) {
  console.log(`${signal}: закрываем соединения`)
  server.close()
  await prisma.$disconnect()
  process.exit(0)
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
