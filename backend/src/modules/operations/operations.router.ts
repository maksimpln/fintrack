import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { HttpError, notFound, send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'
import { body } from '../../lib/validate.js'

const createSchema = z.object({
  accountId: z.string().uuid('Выберите счёт'),
  categoryId: z.string().uuid('Выберите категорию'),
  kind: z.enum(['expense', 'income']),
  amount: z.number().int().positive('Сумма должна быть больше 0'),
  occurredAt: z.string().datetime({ offset: true }).or(z.string().min(10)),
  merchant: z.string().min(1, 'Укажите название').max(120),
  note: z.string().max(500).optional(),
})

const patchSchema = createSchema.partial().extend({
  status: z.enum(['done', 'pending']).optional(),
})

const listQuery = z.object({
  search: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  accountId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(20),
  from: z.string().optional(),
  to: z.string().optional(),
})

const withRefs = {
  category: { select: { id: true, name: true, icon: true, kind: true } },
  account: { select: { id: true, name: true, type: true, last4: true } },
} as const

type OpRow = {
  id: string; accountId: string; categoryId: string | null; kind: string; amount: bigint;
  occurredAt: Date; merchant: string; note: string | null; status: string;
  category?: { id: string; name: string; icon: string; kind: string } | null;
  account?: { id: string; name: string; type: string; last4: string | null } | null;
}

const opDto = (o: OpRow) => ({
  id: o.id,
  accountId: o.accountId,
  categoryId: o.categoryId,
  kind: o.kind,
  amount: Number(o.amount),
  occurredAt: o.occurredAt.toISOString(),
  merchant: o.merchant,
  note: o.note ?? undefined,
  status: o.status,
  category: o.category ? { ...o.category } : undefined,
  account: o.account
    ? { id: o.account.id, kind: o.account.type, name: o.account.name, balance: 0 }
    : undefined,
})

/** Сдвиг баланса счёта: расход уводит в минус, доход — в плюс. */
const delta = (kind: string, amount: bigint) => (kind === 'expense' ? -amount : amount)

export const operationsRouter = Router()
operationsRouter.use(requireAuth)

operationsRouter.get('/', asyncHandler(async (req, res) => {
  const q = listQuery.parse(req.query)
  const userId = uid(req)
  const where = {
    userId,
    ...(q.categoryId ? { categoryId: q.categoryId } : {}),
    ...(q.accountId ? { accountId: q.accountId } : {}),
    ...(q.search
      ? { OR: [{ merchant: { contains: q.search, mode: 'insensitive' as const } },
               { note: { contains: q.search, mode: 'insensitive' as const } }] }
      : {}),
    ...(q.from || q.to
      ? { occurredAt: { ...(q.from ? { gte: new Date(q.from) } : {}), ...(q.to ? { lte: new Date(q.to) } : {}) } }
      : {}),
  }

  const [items, total] = await Promise.all([
    prisma.operation.findMany({
      where, include: withRefs, orderBy: { occurredAt: 'desc' },
      skip: (q.page - 1) * q.limit, take: q.limit,
    }),
    prisma.operation.count({ where }),
  ])

  send(res, 200, { items: items.map(opDto), total, page: q.page, limit: q.limit })
}))

operationsRouter.get('/summary', asyncHandler(async (req, res) => {
  const userId = uid(req)
  const now = new Date()
  const range = z.object({ from: z.string().optional(), to: z.string().optional() }).parse(req.query)

  const monthStart = range.from ? new Date(range.from) : new Date(now.getFullYear(), now.getMonth(), 1)
  const monthEnd = range.to ? new Date(range.to) : undefined
  // Прошлый период — такой же длины, чтобы сравнение было честным.
  const span = (monthEnd ?? now).getTime() - monthStart.getTime()
  const prevStart = new Date(monthStart.getTime() - span)

  const [current, prev] = await Promise.all([
    prisma.operation.groupBy({
      by: ['kind'],
      where: { userId, occurredAt: { gte: monthStart, ...(monthEnd ? { lte: monthEnd } : {}) } },
      _sum: { amount: true },
    }),
    prisma.operation.groupBy({
      by: ['kind'],
      where: { userId, kind: 'expense', occurredAt: { gte: prevStart, lt: monthStart } },
      _sum: { amount: true },
    }),
  ])

  const expenses = Number(current.find(c => c.kind === 'expense')?._sum.amount ?? 0)
  const incomes = Number(current.find(c => c.kind === 'income')?._sum.amount ?? 0)
  const prevExpenses = Number(prev.find(c => c.kind === 'expense')?._sum.amount ?? 0)

  send(res, 200, {
    data: {
      expenses, incomes, balance: incomes - expenses,
      avgPerDay: Math.round(
        expenses /
          Math.max(1, Math.ceil(((monthEnd ?? now).getTime() - monthStart.getTime()) / 86_400_000)),
      ),
      prevExpenses,
    },
  })
}))

operationsRouter.get('/:id', asyncHandler(async (req, res) => {
  const op = await prisma.operation.findFirst({
    where: { id: req.params.id, userId: uid(req) }, include: withRefs,
  })
  if (!op) throw notFound('Операция')
  send(res, 200, { data: opDto(op) })
}))

operationsRouter.post('/', body(createSchema), asyncHandler(async (req, res) => {
  const input = res.locals.body as z.infer<typeof createSchema>
  const userId = uid(req)

  const account = await prisma.account.findFirst({ where: { id: input.accountId, userId } })
  if (!account) throw new HttpError(422, 'ACCOUNT_NOT_FOUND', 'Счёт не найден')

  const op = await prisma.$transaction(async tx => {
    const created = await tx.operation.create({
      data: {
        userId, accountId: input.accountId, categoryId: input.categoryId, kind: input.kind,
        amount: BigInt(input.amount), occurredAt: new Date(input.occurredAt),
        merchant: input.merchant, note: input.note,
      },
      include: withRefs,
    })
    await tx.account.update({
      where: { id: input.accountId },
      data: { balance: { increment: delta(input.kind, BigInt(input.amount)) } },
    })
    return created
  })

  send(res, 201, { data: opDto(op) })
}))

operationsRouter.patch('/:id', body(patchSchema), asyncHandler(async (req, res) => {
  const patch = res.locals.body as z.infer<typeof patchSchema>
  const userId = uid(req)

  const existing = await prisma.operation.findFirst({ where: { id: req.params.id, userId } })
  if (!existing) throw notFound('Операция')

  const nextAmount = patch.amount !== undefined ? BigInt(patch.amount) : existing.amount
  const nextKind = patch.kind ?? existing.kind

  const op = await prisma.$transaction(async tx => {
    // Откатываем вклад старой версии и применяем новый.
    await tx.account.update({
      where: { id: existing.accountId },
      data: { balance: { decrement: delta(existing.kind, existing.amount) } },
    })
    const updated = await tx.operation.update({
      where: { id: existing.id },
      data: {
        accountId: patch.accountId, categoryId: patch.categoryId, kind: patch.kind,
        amount: patch.amount !== undefined ? nextAmount : undefined,
        occurredAt: patch.occurredAt ? new Date(patch.occurredAt) : undefined,
        merchant: patch.merchant, note: patch.note, status: patch.status,
      },
      include: withRefs,
    })
    await tx.account.update({
      where: { id: patch.accountId ?? existing.accountId },
      data: { balance: { increment: delta(nextKind, nextAmount) } },
    })
    return updated
  })

  send(res, 200, { data: opDto(op) })
}))

operationsRouter.delete('/:id', asyncHandler(async (req, res) => {
  const userId = uid(req)
  const existing = await prisma.operation.findFirst({ where: { id: req.params.id, userId } })
  if (!existing) throw notFound('Операция')

  await prisma.$transaction([
    prisma.account.update({
      where: { id: existing.accountId },
      data: { balance: { decrement: delta(existing.kind, existing.amount) } },
    }),
    prisma.operation.delete({ where: { id: existing.id } }),
  ])

  send(res, 200, { ok: true })
}))
