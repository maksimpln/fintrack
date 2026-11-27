import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { HttpError, send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'
import { body } from '../../lib/validate.js'

const itemsSchema = z.object({
  items: z.array(z.object({
    categoryId: z.string().uuid(),
    limitAmount: z.number().int().nonnegative(),
  })).min(1),
})

/** Поля @db.Date хранят только дату: берём полдень UTC, иначе сдвиг на день. */
const dateOnly = (year: number, month: number, day: number) => new Date(Date.UTC(year, month, day, 12))

const periodLabel = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`

/**
 * key — дата периода для полей @db.Date (полдень UTC),
 * start/end — границы для occurredAt в локальном времени пользователя.
 */
function periodBounds(now = new Date(), startDay = 1) {
  const year = now.getFullYear()
  const month = now.getMonth() - (now.getDate() < startDay ? 1 : 0)
  const key = dateOnly(year, month, startDay)
  const start = new Date(year, month, startDay, 0, 0, 0, 0)
  const nextStart = new Date(year, month + 1, startDay, 0, 0, 0, 0)
  const end = new Date(nextStart.getTime() - 1)
  const endKey = dateOnly(end.getFullYear(), end.getMonth(), end.getDate())
  return { key, endKey, start, end }
}

export const budgetsRouter = Router()
budgetsRouter.use(requireAuth)

budgetsRouter.get('/current', asyncHandler(async (req, res) => {
  const userId = uid(req)
  const settings = await prisma.settings.findUnique({ where: { userId } })
  const { key, start, end } = periodBounds(new Date(), settings?.monthStartDay ?? 1)

  const budget = await prisma.budget.findUnique({
    where: { userId_periodStart: { userId, periodStart: key } },
    include: {
      items: {
        include: { category: { select: { id: true, name: true, icon: true } } },
        orderBy: { limitAmount: 'desc' },
      },
    },
  })

  if (!budget) {
    send(res, 200, {
      data: {
        period: periodLabel(key),
        totalLimit: Number(settings?.monthlyLimit ?? 0),
        totalSpent: 0,
        items: [],
      },
    })
    return
  }

  const spentByCategory = await prisma.operation.groupBy({
    by: ['categoryId'],
    where: { userId, kind: 'expense', occurredAt: { gte: start, lte: end } },
    _sum: { amount: true },
  })
  const spent = new Map(spentByCategory.map(r => [r.categoryId, Number(r._sum.amount ?? 0)]))

  const items = budget.items.map(i => ({
    categoryId: i.categoryId,
    category: i.category,
    limit: Number(i.limitAmount),
    spent: spent.get(i.categoryId) ?? 0,
  }))

  send(res, 200, {
    data: {
      period: periodLabel(key),
      totalLimit: Number(budget.totalLimit),
      totalSpent: items.reduce((s, i) => s + i.spent, 0),
      items,
    },
  })
}))

budgetsRouter.patch('/current/items', body(itemsSchema), asyncHandler(async (req, res) => {
  const { items } = res.locals.body as z.infer<typeof itemsSchema>
  const userId = uid(req)
  const settings = await prisma.settings.findUnique({ where: { userId } })
  const { key, endKey } = periodBounds(new Date(), settings?.monthStartDay ?? 1)

  const totalLimit = BigInt(items.reduce((s, i) => s + i.limitAmount, 0))
  if (totalLimit === 0n) throw new HttpError(422, 'EMPTY_BUDGET', 'Задайте хотя бы один лимит')

  const budget = await prisma.budget.upsert({
    where: { userId_periodStart: { userId, periodStart: key } },
    create: { userId, periodStart: key, periodEnd: endKey, totalLimit },
    update: { totalLimit, periodEnd: endKey },
  })

  await prisma.$transaction([
    prisma.budgetItem.deleteMany({ where: { budgetId: budget.id } }),
    prisma.budgetItem.createMany({
      data: items.map(i => ({
        budgetId: budget.id, categoryId: i.categoryId, limitAmount: BigInt(i.limitAmount),
      })),
    }),
  ])

  send(res, 200, { data: { id: budget.id, totalLimit: Number(totalLimit) } })
}))
