import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { notFound, send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'
import { body } from '../../lib/validate.js'

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  isFrozen: z.boolean().optional(),
})

export const accountDto = (a: {
  id: string; type: string; name: string; bank: string | null;
  last4: string | null; balance: bigint; isFrozen: boolean
}) => ({
  id: a.id, kind: a.type, name: a.name, bank: a.bank ?? undefined,
  last4: a.last4 ?? undefined, balance: Number(a.balance), isFrozen: a.isFrozen,
})

export const accountsRouter = Router()
accountsRouter.use(requireAuth)

accountsRouter.get('/', asyncHandler(async (req, res) => {
  const accounts = await prisma.account.findMany({
    where: { userId: uid(req) }, orderBy: { createdAt: 'asc' },
  })
  send(res, 200, { data: accounts.map(accountDto) })
}))

accountsRouter.get('/:id', asyncHandler(async (req, res) => {
  const account = await prisma.account.findFirst({ where: { id: req.params.id, userId: uid(req) } })
  if (!account) throw notFound('Счёт')
  send(res, 200, { data: accountDto(account) })
}))

accountsRouter.patch('/:id', body(patchSchema), asyncHandler(async (req, res) => {
  const patch = res.locals.body as z.infer<typeof patchSchema>
  const existing = await prisma.account.findFirst({ where: { id: req.params.id, userId: uid(req) } })
  if (!existing) throw notFound('Счёт')
  const account = await prisma.account.update({
    where: { id: existing.id },
    data: {
      name: patch.name,
      isFrozen: patch.isFrozen === undefined ? undefined : patch.isFrozen,
    },
  })
  send(res, 200, { data: accountDto(account) })
}))
