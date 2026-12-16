import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

interface Settings { currency: 'RUB'; theme: 'light'; monthStartDay: number; notifications: boolean }
interface SettingsCtx extends Settings { update: (patch: Partial<Settings>) => void }

const DEFAULTS: Settings = { currency: 'RUB', theme: 'light', monthStartDay: 1, notifications: true }
const Ctx = createContext<SettingsCtx | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Settings>(() => {
    const raw = localStorage.getItem('balans.settings')
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS
  })

  const update = useCallback((patch: Partial<Settings>) => {
    setState(prev => {
      const next = { ...prev, ...patch }
      localStorage.setItem('balans.settings', JSON.stringify(next))
      return next
    })
  }, [])

  const value = useMemo(() => ({ ...state, update }), [state, update])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSettings() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSettings должен вызываться внутри SettingsProvider')
  return ctx
}
