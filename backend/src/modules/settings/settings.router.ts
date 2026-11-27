import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'
import { body } from '../../lib/validate.js'
import type { Prisma } from '@prisma/client'

const schema = z.object({
  currency: z.string().length(3).optional(),
  monthlyLimit: z.number().int().nonnegative().optional(),
  monthStartDay: z.number().int().min(1).max(28).optional(),
  theme: z.enum(['light', 'dark']).optional(),
  notifications: z.record(z.unknown()).optional(),
})

const dto = (s: {
  currency: string; monthlyLimit: bigint; monthStartDay: number; theme: string; notifications: unknown
}) => ({
  currency: s.currency, monthlyLimit: Number(s.monthlyLimit),
  monthStartDay: s.monthStartDay, theme: s.theme, notifications: s.notifications,
})

export const settingsRouter = Router()
settingsRouter.use(requireAuth)

settingsRouter.get('/', asyncHandler(async (req, res) => {
  const userId = uid(req)
  const settings = await prisma.settings.upsert({ where: { userId }, create: { userId }, update: {} })
  send(res, 200, { data: dto(settings) })
}))

settingsRouter.patch('/', body(schema), asyncHandler(async (req, res) => {
  const patch = res.locals.body as z.infer<typeof schema>
  const userId = uid(req)
  const settings = await prisma.settings.upsert({
    where: { userId },
    create: {
      userId, currency: patch.currency ?? 'RUB',
      monthlyLimit: BigInt(patch.monthlyLimit ?? 0),
      monthStartDay: patch.monthStartDay ?? 1,
      theme: patch.theme ?? 'light',
      notifications: (patch.notifications ?? {}) as Prisma.InputJsonValue,
    },
    update: {
      currency: patch.currency,
      monthlyLimit: patch.monthlyLimit !== undefined ? BigInt(patch.monthlyLimit) : undefined,
      monthStartDay: patch.monthStartDay,
      theme: patch.theme,
      notifications: patch.notifications as Prisma.InputJsonValue | undefined,
    },
  })
  send(res, 200, { data: dto(settings) })
}))
