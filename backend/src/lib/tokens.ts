import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from './env.js'

export interface AccessPayload { sub: string; email: string }

export function signAccess(userId: string, email: string): string {
  return jwt.sign({ sub: userId, email } satisfies AccessPayload, env.jwtSecret, {
    expiresIn: env.accessTtl as jwt.SignOptions['expiresIn'],
  })
}

export function verifyAccess(token: string): AccessPayload | null {
  try {
    return jwt.verify(token, env.jwtSecret) as AccessPayload
  } catch {
    return null
  }
}

export function newRefreshToken(): { raw: string; hash: string; expiresAt: Date } {
  const raw = crypto.randomBytes(48).toString('base64url')
  const hash = crypto.createHash('sha256').update(raw).digest('hex')
  const expiresAt = new Date(Date.now() + env.refreshTtlDays * 24 * 60 * 60 * 1000)
  return { raw, hash, expiresAt }
}

export const hashRefresh = (raw: string) => crypto.createHash('sha256').update(raw).digest('hex')
