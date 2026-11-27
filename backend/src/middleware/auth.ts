import type { NextFunction, Request, Response } from 'express'
import { verifyAccess } from '../lib/tokens.js'
import { HttpError } from '../lib/http.js'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    next(new HttpError(401, 'UNAUTHORIZED', 'Требуется авторизация'))
    return
  }
  const payload = verifyAccess(header.slice(7))
  if (!payload) {
    next(new HttpError(401, 'UNAUTHORIZED', 'Сессия истекла, войдите снова'))
    return
  }
  req.userId = payload.sub
  next()
}

/** Для обработчиков внутри requireAuth: userId гарантированно есть. */
export function uid(req: Request): string {
  if (!req.userId) throw new HttpError(401, 'UNAUTHORIZED', 'Требуется авторизация')
  return req.userId
}
