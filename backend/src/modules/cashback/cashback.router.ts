import { Router } from 'express'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'

export const cashbackRouter = Router()
cashbackRouter.use(requireAuth)

cashbackRouter.get('/', asyncHandler(async (req, res) => {
  const userId = uid(req)

  // Шесть месяцев, текущий последним: подпись берём от самой даты месяца.
  const now = new Date()
  const format = new Intl.DateTimeFormat('ru-RU', { month: 'long' })
  const windows = Array.from({ length: 6 }, (_, i) => ({
    from: new Date(now.getFullYear(), now.getMonth() + i - 5, 1),
    to: new Date(now.getFullYear(), now.getMonth() + i - 4, 1),
  }))

  const [entries, total, monthTotals] = await Promise.all([
    prisma.cashbackEntry.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }, take: 30,
      include: { category: { select: { name: true } } },
    }),
    prisma.cashbackEntry.aggregate({ where: { userId }, _sum: { amount: true } }),
    // Историю считаем по всем записям пользователя, а не по последним 30.
    Promise.all(windows.map(w => prisma.cashbackEntry.aggregate({
      where: { userId, createdAt: { gte: w.from, lt: w.to } }, _sum: { amount: true },
    }))),
  ])

  send(res, 200, {
    data: {
      total: Number(total._sum.amount ?? 0),
      // 10 баллов за рубль: сумма приходит в копейках, поэтому делим на 10.
      points: Math.round(Number(total._sum.amount ?? 0) / 10),
      entries: entries.map(e => ({
        id: e.id, amount: Number(e.amount), rate: e.rate,
        category: e.category?.name ?? 'Без категории',
        createdAt: e.createdAt.toISOString(),
      })),
      // Месяцы без начислений остаются в списке с нулём — график не «прыгает».
      months: windows.map((w, i) => ({
        label: format.format(w.from),
        amount: Number(monthTotals[i]._sum.amount ?? 0),
      })),
    },
  })
}))
