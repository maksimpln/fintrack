import type { NextFunction, Request, RequestHandler, Response } from 'express'

/** Оборачивает асинхронный обработчик, чтобы отказ уходил в error-middleware. */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => { void fn(req, res, next).catch(next) }
