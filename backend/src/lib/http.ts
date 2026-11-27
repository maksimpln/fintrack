import type { Response } from 'express'

/** BigInt (копейки) уходит в JSON числом: суммы в рублях заведомо ниже 2^53. */
export function send(res: Response, status: number, payload: unknown): void {
  res.status(status).type('application/json').send(
    JSON.stringify(payload, (_k, v) => (typeof v === 'bigint' ? Number(v) : v)),
  )
}

export class HttpError extends Error {
  status: number
  code: string
  fields?: Record<string, string>
  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export const notFound = (what = 'Ресурс') => new HttpError(404, 'NOT_FOUND', `${what} не найден`)
