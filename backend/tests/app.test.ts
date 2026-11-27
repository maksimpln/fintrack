import express from 'express'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from '../src/app.js'
import { errorHandler } from '../src/middleware/error.js'

/* База в тестах не нужна: клиент Prisma подменён, запросы к нему падают явно. */
const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    session: {
      create: vi.fn(),
      findFirst: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}))

vi.mock('../src/lib/prisma.js', () => ({ prisma: prismaMock }))

const ORIGINAL_CORS_ORIGIN = process.env.CORS_ORIGIN

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  if (ORIGINAL_CORS_ORIGIN === undefined) delete process.env.CORS_ORIGIN
  else process.env.CORS_ORIGIN = ORIGINAL_CORS_ORIGIN
})

describe('createApp', () => {
  it('GET /api/v1/health отдаёт 200 и status ok', async () => {
    const res = await request(createApp()).get('/api/v1/health')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ status: 'ok' })
    expect(Number.isNaN(Date.parse(res.body.ts))).toBe(false)
  })

  it('неизвестный путь отдаёт 404 с кодом NOT_FOUND', async () => {
    const res = await request(createApp()).get('/api/v1/nope')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'Метод не найден', code: 'NOT_FOUND' })
  })

  it('логин с пустым телом отклоняется до обращения к БД', async () => {
    const res = await request(createApp()).post('/api/v1/auth/login').send({})

    /* В приложении ошибки валидации отдаёт errorHandler как 422 VALIDATION, а не 400.
       Для отсутствующих полей zod подставляет своё «Required». */
    expect(res.status).toBe(422)
    expect(res.body.code).toBe('VALIDATION')
    expect(res.body.message).toBe('Проверьте поля формы')
    expect(res.body.fields).toEqual({ email: 'Required', password: 'Required' })
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled()
    expect(prismaMock.session.create).not.toHaveBeenCalled()
  })

  it('логин с неверным паролем тоже не требует живой БД', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null)
    const res = await request(createApp())
      .post('/api/v1/auth/login')
      .send({ email: 'user@example.com', password: 'secret' })

    expect(res.status).toBe(401)
    expect(res.body.code).toBe('INVALID_CREDENTIALS')
    expect(prismaMock.user.findUnique).toHaveBeenCalledTimes(1)
  })

  it('CORS preflight с разрешённым Origin отдаёт 204 и заголовки', async () => {
    process.env.CORS_ORIGIN = 'http://localhost:5180,https://balans.example'

    const res = await request(createApp())
      .options('/api/v1/health')
      .set('Origin', 'https://balans.example')
      .set('Access-Control-Request-Method', 'GET')

    expect(res.status).toBe(204)
    expect(res.headers['access-control-allow-origin']).toBe('https://balans.example')
    expect(res.headers['access-control-allow-methods']).toContain('GET')
    expect(res.headers['access-control-allow-headers']).toContain('Authorization')
    expect(res.headers.vary).toBe('Origin')
  })

  it('CORS не пускает чужой Origin', async () => {
    process.env.CORS_ORIGIN = 'http://localhost:5180'

    const res = await request(createApp())
      .options('/api/v1/health')
      .set('Origin', 'https://evil.example')

    expect(res.status).toBe(204)
    expect(res.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('закрытый маршрут без токена отдаёт 401 и не ходит в БД', async () => {
    const res = await request(createApp()).get('/api/v1/accounts')

    expect(res.status).toBe(401)
    expect(res.body.code).toBe('UNAUTHORIZED')
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled()
  })

  it('обработчик ошибок не отдаёт стектрейс и текст исключения', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    const app = express()
    app.get('/boom', () => {
      throw new Error('секрет: пароль=admin')
    })
    app.use(errorHandler)

    const res = await request(app).get('/boom')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Внутренняя ошибка сервера. Мы уже разбираемся.',
      code: 'INTERNAL',
      incidentCode: expect.stringMatching(/^INC-[0-9A-Z]+$/) as unknown as string,
    })
    expect(JSON.stringify(res.body)).not.toContain('секрет')
    expect(JSON.stringify(res.body)).not.toContain('Error')
    expect(res.body).not.toHaveProperty('stack')
    expect(consoleError).toHaveBeenCalledTimes(1)
  })
})
