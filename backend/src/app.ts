import express from 'express'
import cookieParser from 'cookie-parser'
import { errorHandler } from './middleware/error.js'
import { authRouter } from './modules/auth/auth.router.js'
import { accountsRouter } from './modules/accounts/accounts.router.js'
import { categoriesRouter } from './modules/categories/categories.router.js'
import { operationsRouter } from './modules/operations/operations.router.js'
import { transfersRouter } from './modules/transfers/transfers.router.js'
import { budgetsRouter } from './modules/budgets/budgets.router.js'
import { goalsRouter } from './modules/goals/goals.router.js'
import { notificationsRouter } from './modules/notifications/notifications.router.js'
import { subscriptionsRouter } from './modules/subscriptions/subscriptions.router.js'
import { cashbackRouter } from './modules/cashback/cashback.router.js'
import { analyticsRouter } from './modules/analytics/analytics.router.js'
import { settingsRouter } from './modules/settings/settings.router.js'
import type { NextFunction, Request, Response } from 'express'
import { send } from './lib/http.js'
import { env } from './lib/env.js'

/** Раздельный хостинг: пускаем только явно перечисленные адреса фронтенда. */
function cors(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin
  const allowed = (process.env.CORS_ORIGIN ?? '')
    .split(',').map(s => s.trim()).filter(Boolean)
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Max-Age', '86400')
  }
  if (req.method === 'OPTIONS') { res.status(204).end(); return }
  next()
}

/** HTTPS терминирует само API, поэтому HSTS ставится здесь, а не в веб-сервере. */
function hsts(_req: Request, res: Response, next: NextFunction) {
  if (env.isTls) res.setHeader('Strict-Transport-Security', 'max-age=31536000')
  next()
}

export function createApp() {
  const app = express()

  app.use(hsts)
  app.use(cors)
  app.use(express.json({ limit: '1mb' }))
  app.use(cookieParser())

  const api = express.Router()
  api.get('/health', (_req, res) => send(res, 200, { status: 'ok', ts: new Date().toISOString() }))

  api.use('/auth', authRouter)
  api.use('/accounts', accountsRouter)
  api.use('/categories', categoriesRouter)
  api.use('/operations', operationsRouter)
  api.use('/transfers', transfersRouter)
  api.use('/budgets', budgetsRouter)
  api.use('/goals', goalsRouter)
  api.use('/notifications', notificationsRouter)
  api.use('/subscriptions', subscriptionsRouter)
  api.use('/cashback', cashbackRouter)
  api.use('/analytics', analyticsRouter)
  api.use('/settings', settingsRouter)

  app.use('/api/v1', api)
  app.use('/api', (_req, res) => send(res, 404, { message: 'Метод не найден', code: 'NOT_FOUND' }))
  app.use(errorHandler)

  return app
}
