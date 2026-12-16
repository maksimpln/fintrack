import { request, USE_MOCK } from './http'
import { tokenStore } from './token'
import { mock, db, DEMO_PASSWORD } from './mock'
import type { User } from '../interfaces/domain'

type AuthResponse = { user: User; accessToken: string; refreshToken: string }

export const authApi = {
  async login(email: string, password: string): Promise<AuthResponse | null> {
    if (USE_MOCK) {
      const knownEmail = db.user.email.toLowerCase() === email.trim().toLowerCase()
      if (!knownEmail || password !== DEMO_PASSWORD) return null
      return mock.delay({ user: { ...db.user }, accessToken: 'mock.token', refreshToken: 'mock.refresh' })
    }
    return request<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } })
  },

  async register(name: string, email: string, password: string): Promise<AuthResponse | null> {
    if (USE_MOCK) {
      return mock.delay({ user: { ...db.user, name, email }, accessToken: 'mock.token', refreshToken: 'mock.refresh' })
    }
    return request<AuthResponse>('/auth/register', { method: 'POST', body: { name, email, password } })
  },

  async updateProfile(patch: { name?: string; email?: string }): Promise<User | null> {
    if (USE_MOCK) return mock.delay({ ...db.user, ...patch })
    return request<User>('/auth/me', { method: 'PATCH', body: patch })
  },

  async me(): Promise<User | null> {
    if (USE_MOCK) return mock.delay(db.user)
    return request<User>('/auth/me')
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<boolean> {
    if (USE_MOCK) return currentPassword.length >= 4
    return (await request('/auth/password', { method: 'PATCH', body: { currentPassword, newPassword } })) !== null
  },

  async deleteAccount(): Promise<boolean> {
    if (USE_MOCK) return true
    return (await request('/auth/me', { method: 'DELETE' })) !== null
  },

  async logout(): Promise<boolean> {
    if (USE_MOCK) return true
    const refreshToken = tokenStore.getRefresh()
    return (await request('/auth/logout', { method: 'POST', body: { refreshToken } })) !== null
  },
}
