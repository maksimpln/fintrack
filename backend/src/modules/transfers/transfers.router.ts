import { Router } from 'express'
import crypto from 'node:crypto'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { HttpError, send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'
import { body } from '../../lib/validate.js'

const schema = z.object({
  fromAccountId: z.string().uuid(),
  toAccountId: z.string().uuid(),
  amount: z.number().int().positive('Сумма должна быть больше 0'),
  comment: z.string().max(200).optional(),
  idempotencyKey: z.string().min(8).optional(),
})

export const transfersRouter = Router()
transfersRouter.use(requireAuth)

transfersRouter.post('/', body(schema), asyncHandler(async (req, res) => {
  const input = res.locals.body as z.infer<typeof schema>
  const userId = uid(req)

  if (input.fromAccountId === input.toAccountId) {
    throw new HttpError(422, 'SAME_ACCOUNT', 'Счёт списания и зачисления совпадают')
  }

  const key = input.idempotencyKey ?? crypto.randomUUID()

  // Повтор с тем же ключом не создаёт второй перевод.
  const existing = await prisma.transfer.findUnique({ where: { idempotencyKey: key } })
  if (existing) {
    send(res, 200, { data: { id: existing.id, amount: Number(existing.amount), repeated: true } })
    return
  }

  const amount = BigInt(input.amount)
  const [from, to] = await Promise.all([
    prisma.account.findFirst({ where: { id: input.fromAccountId, userId } }),
    prisma.account.findFirst({ where: { id: input.toAccountId, userId } }),
  ])
  if (!from || !to) throw new HttpError(422, 'ACCOUNT_NOT_FOUND', 'Счёт не найден')
  if (from.isFrozen) throw new HttpError(422, 'ACCOUNT_FROZEN', 'Карта заблокирована')
  if (from.balance < amount) throw new HttpError(422, 'INSUFFICIENT_FUNDS', 'Недостаточно средств')

  const transfer = await prisma.$transaction(async tx => {
    const created = await tx.transfer.create({
      data: {
        userId, fromAccountId: from.id, toAccountId: to.id,
        amount, idempotencyKey: key, comment: input.comment,
      },
    })

    // Один перевод = две операции в одной транзакции, связанные transfer_id.
    await tx.operation.createMany({
      data: [
        {
          userId, accountId: from.id, kind: 'expense', amount,
          occurredAt: new Date(), merchant: `Перевод на ${to.name}`,
          note: input.comment, transferId: created.id,
        },
        {
          userId, accountId: to.id, kind: 'income', amount,
          occurredAt: new Date(), merchant: `Перевод с ${from.name}`,
          note: input.comment, transferId: created.id,
        },
      ],
    })

    await tx.account.update({ where: { id: from.id }, data: { balance: { decrement: amount } } })
    await tx.account.update({ where: { id: to.id }, data: { balance: { increment: amount } } })

    return created
  })

  send(res, 201, {
    data: { id: transfer.id, amount: Number(transfer.amount), repeated: false },
  })
}))
