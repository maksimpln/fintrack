import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth.api'
import { LAST_ERROR } from '../api/http'
import { tokenStore } from '../api/token'
import type { User } from '../interfaces/domain'

type Status = 'idle' | 'loading' | 'authed' | 'guest'

interface AuthCtx {
  user: User | null
  status: Status
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = sessionStorage.getItem('balans.user')
    return raw ? (JSON.parse(raw) as User) : null
  })
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!tokenStore.get()) { setStatus('guest'); return }
    setStatus('loading')
    authApi.me().then(u => {
      if (u) {
        setUser(u)
        sessionStorage.setItem('balans.user', JSON.stringify(u))
        setStatus('authed')
        return
      }
      // Сеть отвалилась — сессию не трогаем, экраны покажут свои состояния ошибки.
      if (LAST_ERROR.status === 0) { setStatus('authed'); return }
      tokenStore.clear()
      sessionStorage.removeItem('balans.user')
      setStatus('guest')
    })
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setError(null); setStatus('loading')
    const res = await authApi.login(email, password)
    if (!res) { setStatus('guest'); setError('Неверная почта или пароль'); return false }
    tokenStore.set(res.accessToken)
    tokenStore.setRefresh(res.refreshToken)
    sessionStorage.setItem('balans.user', JSON.stringify(res.user))
    setUser(res.user); setStatus('authed')
    return true
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    setError(null); setStatus('loading')
    const res = await authApi.register(name, email, password)
    if (!res) { setStatus('guest'); setError('Не удалось создать аккаунт'); return false }
    tokenStore.set(res.accessToken)
    tokenStore.setRefresh(res.refreshToken)
    sessionStorage.setItem('balans.user', JSON.stringify(res.user))
    setUser(res.user); setStatus('authed')
    return true
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    tokenStore.clear()
    sessionStorage.removeItem('balans.user')
    setUser(null); setStatus('guest')
  }, [])

  const refreshUser = useCallback(async () => {
    const fresh = await authApi.me()
    if (!fresh) return
    sessionStorage.setItem('balans.user', JSON.stringify(fresh))
    setUser(fresh)
  }, [])

  const value = useMemo(
    () => ({ user, status, error, login, register, logout, refreshUser }),
    [user, status, error, login, register, logout, refreshUser],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth должен вызываться внутри AuthProvider')
  return ctx
}
