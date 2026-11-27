import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { notFound, send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'
import { body } from '../../lib/validate.js'

const schema = z.object({
  name: z.string().min(1, 'Введите название'),
  amount: z.number().int().positive('Сумма должна быть больше 0'),
  period: z.string().default('month'),
  nextChargeAt: z.string(),
})

const dto = (s: {
  id: string; name: string; amount: bigint; period: string;
  nextChargeAt: Date; status: string
}) => ({
  id: s.id, name: s.name, amount: Number(s.amount), period: s.period,
  nextChargeAt: s.nextChargeAt.toISOString().slice(0, 10), status: s.status,
})

export const subscriptionsRouter = Router()
subscriptionsRouter.use(requireAuth)

subscriptionsRouter.get('/', asyncHandler(async (req, res) => {
  const status = z.enum(['active', 'paused', 'all']).catch('all').parse(req.query.status)
  const items = await prisma.subscription.findMany({
    where: { userId: uid(req), ...(status === 'all' ? {} : { status }) },
    orderBy: { nextChargeAt: 'asc' },
  })
  const active = items.filter(i => i.status === 'active')
  send(res, 200, {
    data: items.map(dto),
    total: active.reduce((s, i) => s + Number(i.amount), 0),
  })
}))

subscriptionsRouter.post('/', body(schema), asyncHandler(async (req, res) => {
  const input = res.locals.body as z.infer<typeof schema>
  const item = await prisma.subscription.create({
    data: {
      userId: uid(req), name: input.name, amount: BigInt(input.amount),
      period: input.period, nextChargeAt: new Date(input.nextChargeAt),
    },
  })
  send(res, 201, { data: dto(item) })
}))

subscriptionsRouter.delete('/:id', asyncHandler(async (req, res) => {
  const found = await prisma.subscription.findFirst({
    where: { id: req.params.id, userId: uid(req) },
  })
  if (!found) throw notFound('Подписка')
  await prisma.subscription.update({ where: { id: found.id }, data: { status: 'paused' } })
  send(res, 200, { ok: true })
}))
