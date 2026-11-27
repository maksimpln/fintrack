import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { notFound, send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'
import { body } from '../../lib/validate.js'

const createSchema = z.object({
  name: z.string().min(1, 'Введите название'),
  icon: z.string().default('target'),
  targetAmount: z.number().int().positive('Цель должна быть больше 0'),
  savedAmount: z.number().int().nonnegative().default(0),
  autoMonthly: z.number().int().nonnegative().default(0),
  deadline: z.string().optional(),
})

const contributionSchema = z.object({
  amount: z.number().int().positive('Сумма должна быть больше 0'),
  accountId: z.string().uuid().optional(),
})

const goalDto = (g: {
  id: string; name: string; icon: string; targetAmount: bigint; savedAmount: bigint;
  autoMonthly: bigint; deadline: Date | null
}) => ({
  id: g.id, name: g.name, icon: g.icon,
  target: Number(g.targetAmount), saved: Number(g.savedAmount), monthly: Number(g.autoMonthly),
  deadline: g.deadline ? `к ${g.deadline.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'без срока',
  tone: 'accent' as const,
})

export const goalsRouter = Router()
goalsRouter.use(requireAuth)

goalsRouter.get('/', asyncHandler(async (req, res) => {
  const goals = await prisma.goal.findMany({
    where: { userId: uid(req) }, orderBy: { createdAt: 'asc' },
  })
  send(res, 200, { data: goals.map(goalDto) })
}))

goalsRouter.post('/', body(createSchema), asyncHandler(async (req, res) => {
  const input = res.locals.body as z.infer<typeof createSchema>
  const goal = await prisma.goal.create({
    data: {
      userId: uid(req), name: input.name, icon: input.icon,
      targetAmount: BigInt(input.targetAmount), savedAmount: BigInt(input.savedAmount),
      autoMonthly: BigInt(input.autoMonthly),
      deadline: input.deadline ? new Date(input.deadline) : null,
    },
  })
  send(res, 201, { data: goalDto(goal) })
}))

goalsRouter.post('/:id/contributions', body(contributionSchema), asyncHandler(async (req, res) => {
  const input = res.locals.body as z.infer<typeof contributionSchema>
  const userId = uid(req)
  const goal = await prisma.goal.findFirst({ where: { id: req.params.id, userId } })
  if (!goal) throw notFound('Цель')

  const amount = BigInt(input.amount)
  const updated = await prisma.$transaction(async tx => {
    await tx.goalContribution.create({
      data: { goalId: goal.id, accountId: input.accountId, amount, occurredAt: new Date() },
    })
    if (input.accountId) {
      await tx.account.update({
        where: { id: input.accountId }, data: { balance: { decrement: amount } },
      })
    }
    return tx.goal.update({
      where: { id: goal.id }, data: { savedAmount: { increment: amount } },
    })
  })

  send(res, 201, { data: goalDto(updated) })
}))
