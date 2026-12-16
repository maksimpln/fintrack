import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type Period = 'month' | 'prev' | 'prev2' | 'custom'

interface Filters {
  period: Period
  search: string
  categoryId: string | null
  accountId: string | null
}

interface FiltersCtx extends Filters {
  setPeriod: (p: Period) => void
  setSearch: (s: string) => void
  setCategory: (id: string | null) => void
  setAccount: (id: string | null) => void
  reset: () => void
}

const DEFAULTS: Filters = { period: 'month', search: '', categoryId: null, accountId: null }
const Ctx = createContext<FiltersCtx | null>(null)

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Filters>(DEFAULTS)
  const patch = useCallback((p: Partial<Filters>) => setState(prev => ({ ...prev, ...p })), [])

  const value = useMemo<FiltersCtx>(() => ({
    ...state,
    setPeriod: p => patch({ period: p }),
    setSearch: s => patch({ search: s }),
    setCategory: id => patch({ categoryId: id }),
    setAccount: id => patch({ accountId: id }),
    reset: () => setState(DEFAULTS),
  }), [state, patch])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useFilters() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useFilters должен вызываться внутри FiltersProvider')
  return ctx
}
