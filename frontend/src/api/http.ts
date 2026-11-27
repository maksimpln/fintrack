import { tokenStore } from './token'

export const API_BASE = import.meta.env.VITE_API_BASE || '/api/v1'
export const USE_MOCK = import.meta.env.VITE_MOCK === '1'

export class ApiError extends Error {
  code: string
  status: number
  constructor(message: string, code: string, status: number) {
    super(message)
    this.code = code
    this.status = status
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | undefined>
  /** Внутренний флаг: после обновления токена повторяем запрос ровно один раз. */
  retried?: boolean
}

/* Параллельные 401 не должны устраивать гонку обновлений — делим один запрос на всех. */
let refreshing: Promise<boolean> | null = null

async function refreshSession(): Promise<boolean> {
  const refresh = tokenStore.getRefresh()
  if (!refresh) return false

  refreshing ??= (async () => {
    try {
      const res = await fetch(API_BASE + '/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: refresh }),
      })
      if (!res.ok) return false
      const data = (await res.json()) as { accessToken?: string; refreshToken?: string }
      if (!data.accessToken || !data.refreshToken) return false
      tokenStore.set(data.accessToken)
      tokenStore.setRefresh(data.refreshToken)
      return true
    } catch {
      return false
    } finally {
      refreshing = null
    }
  })()

  return refreshing
}

/** Единая точка выхода в сеть. Возвращает данные или null — исключения не пробрасываются. */
export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T | null> {
  const url = new URL(API_BASE + path, window.location.origin)
  Object.entries(opts.query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  })

  try {
    const res = await fetch(url, {
      method: opts.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(tokenStore.get() ? { Authorization: `Bearer ${tokenStore.get()}` } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    })

    const authFree = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']
    if (res.status === 401 && !opts.retried && !authFree.includes(path)) {
      if (await refreshSession()) return request<T>(path, { ...opts, retried: true })
    }

    if (!res.ok) {
      const payload = await res.json().catch(() => ({}))
      throw new ApiError(
        Array.isArray(payload?.message) ? payload.message.join('. ') : payload?.message ?? 'Ошибка запроса',
        payload?.code ?? 'HTTP_ERROR',
        res.status,
      )
    }
    if (res.status === 204) return {} as T
    return (await res.json()) as T
  } catch (e) {
    if (e instanceof ApiError) return handleError(e)
    return handleError(new ApiError('Сервер недоступен. Проверьте соединение.', 'NETWORK', 0))
  }
}

export const LAST_ERROR = { message: '', status: 0 }

function handleError(e: ApiError): null {
  LAST_ERROR.message = e.message
  LAST_ERROR.status = e.status
  if (e.status === 401) tokenStore.clear()
  return null
}
