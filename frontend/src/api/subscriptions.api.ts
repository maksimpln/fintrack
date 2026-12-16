import { request, USE_MOCK } from './http'
import { mock, db } from './mock'
import type { Subscription } from '../interfaces/domain'

export const subscriptionsApi = {
  async list(): Promise<{ items: Subscription[]; total: number } | null> {
    if (USE_MOCK) {
      const items = db.subscriptions.map(s => ({ ...s }))
      return mock.delay({ items, total: items.reduce((sum, s) => sum + s.amount, 0) })
    }
    const res = await request<{ data: Subscription[]; total: number }>('/subscriptions')
    return res ? { items: res.data, total: res.total } : null
  },

  async create(input: { name: string; amount: number; nextChargeAt: string }): Promise<Subscription | null> {
    if (USE_MOCK) return null
    const res = await request<{ data: Subscription }>('/subscriptions', { method: 'POST', body: input })
    return res ? res.data : null
  },

  async cancel(id: string): Promise<boolean> {
    if (USE_MOCK) return true
    return (await request(`/subscriptions/${id}`, { method: 'DELETE' })) !== null
  },
}
