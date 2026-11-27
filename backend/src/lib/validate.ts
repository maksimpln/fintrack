import type { NextFunction, Request, Response } from 'express'
import type { ZodType } from 'zod'

/** Разбор тела запроса по схеме; результат кладём в res.locals.body. */
export const body =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    try {
      res.locals.body = schema.parse(req.body)
      next()
    } catch (e) {
      next(e)
    }
  }
