import { readFileSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import { createServer as createHttpsServer } from 'node:https'
import { createApp } from './app.js'
import { env } from './lib/env.js'
import { prisma } from './lib/prisma.js'

const app = createApp()

// в контейнере хостинга порт должен слушать все интерфейсы, локально — только loopback
const host = process.env.HOST ?? (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1')

// В публикации HTTPS терминирует само API: отдельного веб-сервера перед ним нет.
const server = env.isTls
  ? createHttpsServer({ cert: readFileSync(env.tlsCert!), key: readFileSync(env.tlsKey!) }, app)
  : createHttpServer(app)

server.listen(env.port, host, () => {
  const scheme = env.isTls ? 'https' : 'http'
  console.log(`API FinTrack: ${scheme}://${host}:${env.port}/api/v1/health`)
})

async function shutdown(signal: string) {
  console.log(`${signal}: закрываем соединения`)
  server.close()
  await prisma.$disconnect()
  process.exit(0)
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
