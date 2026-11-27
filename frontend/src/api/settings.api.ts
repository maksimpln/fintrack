import { request, USE_MOCK } from './http'

export interface AppSettings {
  currency: string
  monthlyLimit: number
  monthStartDay: number
  theme: 'light' | 'dark'
  notifications: Record<string, unknown>
}

export const settingsApi = {
  async get(): Promise<AppSettings | null> {
    if (USE_MOCK) return { currency: 'RUB', monthlyLimit: 10000000, monthStartDay: 1, theme: 'light', notifications: {} }
    const res = await request<{ data: AppSettings }>('/settings')
    return res ? res.data : null
  },

  async patch(patch: Partial<AppSettings>): Promise<AppSettings | null> {
    if (USE_MOCK) return null
    const res = await request<{ data: AppSettings }>('/settings', { method: 'PATCH', body: patch })
    return res ? res.data : null
  },
}
