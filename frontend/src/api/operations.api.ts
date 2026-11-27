import { request, USE_MOCK, LAST_ERROR } from './http'
import { mock, db } from './mock'
import type { ApiList, Operation } from '../interfaces/domain'

export interface OperationsQuery {
  search?: string
  categoryId?: string
  accountId?: string
  page?: number
  limit?: number
}

function withRefs(op: Operation) {
  return {
    ...op,
    category: db.categories.find(c => c.id === op.categoryId),
    account: db.accounts.find(a => a.id === op.accountId),
  }
}

export const operationsApi = {
  async list(q: OperationsQuery = {}): Promise<ApiList<ReturnType<typeof withRefs>> | null> {
    if (USE_MOCK) {
      const page = q.page ?? 1
      const limit = q.limit ?? 20
      let items = [...db.operations]
      if (q.search) {
        const needle = q.search.toLowerCase()
        items = items.filter(o => o.merchant.toLowerCase().includes(needle))
      }
      if (q.categoryId) items = items.filter(o => o.categoryId === q.categoryId)
      if (q.accountId) items = items.filter(o => o.accountId === q.accountId)
      items.sort((a, b) => +new Date(b.occurredAt) - +new Date(a.occurredAt))
      return mock.delay({
        items: items.slice((page - 1) * limit, page * limit).map(withRefs),
        total: items.length, page, limit,
      })
    }
    return request('/operations', { query: q as Record<string, string | number | undefined> })
  },

  async byId(id: string) {
    if (USE_MOCK) {
      const op = db.operations.find(o => o.id === id)
      return op ? mock.delay(withRefs(op)) : null
    }
    const res = await request<{ data: Operation }>(`/operations/${id}`)
    return res ? res.data : null
  },

  async create(input: Omit<Operation, 'id' | 'status'>) {
    if (USE_MOCK) {
      if (input.amount <= 0) { LAST_ERROR.message = 'Сумма должна быть больше 0'; return null }
      return mock.delay(withRefs(mock.createOperation(input)))
    }
    const res = await request<{ data: Operation }>('/operations', { method: 'POST', body: input })
    return res ? res.data : null
  },

  async update(id: string, patch: Partial<Operation>) {
    if (USE_MOCK) {
      const op = mock.updateOperation(id, patch)
      return op ? mock.delay(withRefs(op)) : null
    }
    const res = await request<{ data: Operation }>(`/operations/${id}`, { method: 'PATCH', body: patch })
    return res ? res.data : null
  },

  async remove(id: string): Promise<boolean> {
    if (USE_MOCK) return mock.delay(mock.deleteOperation(id))
    return (await request(`/operations/${id}`, { method: 'DELETE' })) !== null
  },
}
