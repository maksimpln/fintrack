import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { HttpError, send } from '../lib/http.js'

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {}
    for (const issue of err.issues) fields[issue.path.join('.') || 'body'] = issue.message
    send(res, 422, { message: 'Проверьте поля формы', code: 'VALIDATION', fields })
    return
  }

  if (err instanceof HttpError) {
    send(res, err.status, { message: err.message, code: err.code, fields: err.fields })
    return
  }

  const incidentCode = `INC-${Date.now().toString(36).toUpperCase()}`
  console.error(`[${incidentCode}]`, err)
  send(res, 500, {
    message: 'Внутренняя ошибка сервера. Мы уже разбираемся.',
    code: 'INTERNAL',
    incidentCode,
  })
}
