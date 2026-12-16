import { request, USE_MOCK } from './http'
import { mock, db } from './mock'
import type { Budget, Cashback, Goal, Notification, Summary } from '../interfaces/domain'

export const insightsApi = {
  async summary(range: { from?: string; to?: string } = {}): Promise<Summary | null> {
    if (USE_MOCK) return mock.delay(mock.summary())
    const res = await request<{ data: Summary }>('/operations/summary', { query: range })
    return res ? res.data : null
  },

  async budget(): Promise<Budget | null> {
    if (USE_MOCK) return mock.delay(mock.budget())
    const res = await request<{ data: Budget }>('/budgets/current')
    return res ? res.data : null
  },

  async goals(): Promise<Goal[] | null> {
    if (USE_MOCK) return mock.delay(mock.goals())
    const res = await request<{ data: Goal[] }>('/goals')
    return res ? res.data : null
  },

  async dynamics(): Promise<Array<{ label: string; income: number; expense: number }> | null> {
    if (USE_MOCK) return mock.delay(mock.dynamics())
    const res = await request<{ data: Array<{ label: string; income: number; expense: number }> }>('/analytics/dynamics')
    return res ? res.data : null
  },

  async byCategory(): Promise<Array<{ name: string; amount: number }> | null> {
    if (USE_MOCK) return mock.delay(mock.byCategory())
    const res = await request<{ data: Array<{ name: string; amount: number }> }>('/analytics/by-category')
    return res ? res.data : null
  },

  async readAllNotifications(): Promise<boolean> {
    if (USE_MOCK) return true
    return (await request('/notifications/read-all', { method: 'POST' })) !== null
  },

  async cashback(): Promise<Cashback | null> {
    if (USE_MOCK) return mock.delay({ total: 783000, points: 78300, months: [] })
    const res = await request<{ data: Cashback }>('/cashback')
    return res ? res.data : null
  },

  async notifications(): Promise<Notification[] | null> {
    if (USE_MOCK) return mock.delay([...db.notifications])
    const res = await request<{ items: Notification[] }>('/notifications')
    return res ? res.items : null
  },
}
