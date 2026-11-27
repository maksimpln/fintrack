import { request, USE_MOCK } from './http'
import { mock, db } from './mock'
import type { Account, Category } from '../interfaces/domain'

export const accountsApi = {
  async list(): Promise<Account[] | null> {
    if (USE_MOCK) return mock.delay(db.accounts)
    const res = await request<{ data: Account[] }>('/accounts')
    return res ? res.data : null
  },

  async categories(): Promise<Category[] | null> {
    if (USE_MOCK) return mock.delay(db.categories)
    const res = await request<{ data: Category[] }>('/categories')
    return res ? res.data : null
  },

  async toggleFreeze(id: string): Promise<boolean> {
    if (USE_MOCK) {
      const acc = db.accounts.find(a => a.id === id)
      if (!acc) return false
      acc.isFrozen = !acc.isFrozen
      return true
    }
    return (await request(`/accounts/${id}`, { method: 'PATCH', body: { toggle: true } })) !== null
  },
}
