import { request, USE_MOCK } from './http'
import { mock, db } from './mock'

export interface TransferResult {
  id: string
  amount: number
  repeated: boolean
}

export const transfersApi = {
  async create(input: {
    fromAccountId: string
    toAccountId: string
    amount: number
    comment?: string
    idempotencyKey: string
  }): Promise<TransferResult | null> {
    if (USE_MOCK) {
      const from = db.accounts.find(a => a.id === input.fromAccountId)
      const to = db.accounts.find(a => a.id === input.toAccountId)
      if (!from || !to) return null
      if (from.balance < input.amount) return null
      from.balance -= input.amount
      to.balance += input.amount
      return mock.delay({ id: crypto.randomUUID(), amount: input.amount, repeated: false })
    }
    const res = await request<{ data: TransferResult }>('/transfers', {
      method: 'POST',
      body: input,
    })
    return res ? res.data : null
  },
}
