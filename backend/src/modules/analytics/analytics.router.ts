import { Router } from 'express'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'

export const analyticsRouter = Router()
analyticsRouter.use(requireAuth)

const monthStart = (offset: number) => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + offset, 1)
}

analyticsRouter.get('/summary', asyncHandler(async (req, res) => {
  const userId = uid(req)
  const start = monthStart(0)
  const rows = await prisma.operation.groupBy({
    by: ['kind'], where: { userId, occurredAt: { gte: start } }, _sum: { amount: true },
  })
  const expenses = Number(rows.find(r => r.kind === 'expense')?._sum.amount ?? 0)
  const incomes = Number(rows.find(r => r.kind === 'income')?._sum.amount ?? 0)
  send(res, 200, {
    data: { expenses, incomes, saved: incomes - expenses,
            savingRate: incomes ? Math.round(((incomes - expenses) / incomes) * 100) : 0 },
  })
}))

analyticsRouter.get('/dynamics', asyncHandler(async (req, res) => {
  const userId = uid(req)
  const months: Array<{ label: string; income: number; expense: number }> = []
  const format = new Intl.DateTimeFormat('ru-RU', { month: 'short' })

  // Шесть месяцев, последний — текущий: подпись берём от самой даты, а не из массива.
  for (let offset = -5; offset <= 0; offset++) {
    const from = monthStart(offset)
    const to = monthStart(offset + 1)
    const rows = await prisma.operation.groupBy({
      by: ['kind'], where: { userId, occurredAt: { gte: from, lt: to } }, _sum: { amount: true },
    })
    months.push({
      label: format.format(from).replace('.', ''),
      income: Number(rows.find(r => r.kind === 'income')?._sum.amount ?? 0),
      expense: Number(rows.find(r => r.kind === 'expense')?._sum.amount ?? 0),
    })
  }

  send(res, 200, { data: months })
}))

analyticsRouter.get('/by-category', asyncHandler(async (req, res) => {
  const rows = await prisma.operation.groupBy({
    by: ['categoryId'],
    where: { userId: uid(req), kind: 'expense', occurredAt: { gte: monthStart(0) } },
    _sum: { amount: true },
    orderBy: { _sum: { amount: 'desc' } },
  })

  const categories = await prisma.category.findMany({
    where: { id: { in: rows.map(r => r.categoryId).filter((id): id is string => Boolean(id)) } },
  })
  const names = new Map(categories.map(c => [c.id, c.name]))

  send(res, 200, {
    data: rows
      .filter(r => r.categoryId)
      .map(r => ({
        categoryId: r.categoryId,
        name: names.get(r.categoryId as string) ?? 'Без категории',
        amount: Number(r._sum.amount ?? 0),
      })),
  })
}))
