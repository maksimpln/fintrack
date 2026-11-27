import { beforeEach, describe, expect, it, vi } from 'vitest'

/* http.ts держит модульное состояние (LAST_ERROR, текущий refresh) — на каждый тест берём свежий модуль. */
async function freshHttp(): Promise<typeof import('./http')> {
  vi.resetModules()
  return import('./http')
}

function response(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response
}

describe('request', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('возвращает null и пишет LAST_ERROR при ошибке сети', async () => {
    const { request, LAST_ERROR } = await freshHttp()
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    vi.stubGlobal('fetch', fetchMock)

    await expect(request('/accounts')).resolves.toBeNull()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(LAST_ERROR).toEqual({ message: 'Сервер недоступен. Проверьте соединение.', status: 0 })
  })

  it('после 401 обновляет токен и повторяет запрос ровно один раз', async () => {
    sessionStorage.setItem('balans.access', 'old-access')
    sessionStorage.setItem('balans.refresh', 'refresh-1')
    const { request } = await freshHttp()

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(401, { message: 'Сессия истекла', code: 'UNAUTHORIZED' }))
      .mockResolvedValueOnce(response(200, { accessToken: 'new-access', refreshToken: 'refresh-2' }))
      .mockResolvedValueOnce(response(200, { items: [1, 2] }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(request('/accounts')).resolves.toEqual({ items: [1, 2] })

    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(String(fetchMock.mock.calls[1][0])).toContain('/auth/refresh')

    const retryInit = fetchMock.mock.calls[2][1] as RequestInit
    expect((retryInit.headers as Record<string, string>).Authorization).toBe('Bearer new-access')
    expect(sessionStorage.getItem('balans.access')).toBe('new-access')
    expect(sessionStorage.getItem('balans.refresh')).toBe('refresh-2')
  })

  it('без refresh-токена не повторяет запрос и очищает сессию', async () => {
    sessionStorage.setItem('balans.access', 'access-only')
    const { request, LAST_ERROR } = await freshHttp()

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(401, { message: 'Требуется авторизация', code: 'UNAUTHORIZED' }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(request('/accounts')).resolves.toBeNull()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(LAST_ERROR).toEqual({ message: 'Требуется авторизация', status: 401 })
    expect(sessionStorage.getItem('balans.access')).toBeNull()
  })

  it('не обновляет токен на самом /auth/refresh', async () => {
    sessionStorage.setItem('balans.refresh', 'refresh-1')
    const { request, LAST_ERROR } = await freshHttp()

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(401, { message: 'Сессия истекла, войдите снова', code: 'REFRESH_EXPIRED' }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(request('/auth/refresh', { method: 'POST', body: { refreshToken: 'refresh-1' } }))
      .resolves.toBeNull()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(LAST_ERROR.status).toBe(401)
  })

  it('склеивает массив сообщений валидации в одну строку', async () => {
    const { request, LAST_ERROR } = await freshHttp()

    const fetchMock = vi.fn().mockResolvedValueOnce(
      response(422, { message: ['Проверьте почту', 'Введите пароль'], code: 'VALIDATION' }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(request('/auth/login', { method: 'POST', body: {} })).resolves.toBeNull()

    expect(LAST_ERROR.message).toBe('Проверьте почту. Введите пароль')
    expect(LAST_ERROR.status).toBe(422)
  })

  it('на 204 отдаёт пустой объект без разбора тела', async () => {
    const { request } = await freshHttp()
    const json = vi.fn()
    const fetchMock = vi.fn().mockResolvedValueOnce(
      { ok: true, status: 204, json } as unknown as Response,
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(request('/accounts/1', { method: 'DELETE' })).resolves.toEqual({})
    expect(json).not.toHaveBeenCalled()
  })

  it('добавляет query-параметры и пропускает пустые значения', async () => {
    const { request } = await freshHttp()
    const fetchMock = vi.fn().mockResolvedValueOnce(response(200, { ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    await request('/operations', { query: { from: '2026-01-01', to: '', accountId: 7 } })

    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(url.searchParams.get('from')).toBe('2026-01-01')
    expect(url.searchParams.get('accountId')).toBe('7')
    expect(url.searchParams.has('to')).toBe(false)
  })
})
