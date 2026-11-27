import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { HttpError, send } from '../../lib/http.js'
import { body } from '../../lib/validate.js'
import { DEFAULT_CATEGORIES } from '../../lib/defaults.js'
import { hashRefresh, newRefreshToken, signAccess } from '../../lib/tokens.js'
import { requireAuth, uid } from '../../middleware/auth.js'

const registerSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа'),
  email: z.string().email('Некорректная почта'),
  password: z.string().min(6, 'Минимум 6 символов'),
})

const loginSchema = z.object({
  email: z.string().email('Некорректная почта'),
  password: z.string().min(1, 'Введите пароль'),
})

const publicUser = (u: { id: string; name: string; email: string }) =>
  ({ id: u.id, name: u.name, email: u.email })

async function issue(userId: string, email: string, userAgent?: string) {
  const { raw, hash, expiresAt } = newRefreshToken()
  await prisma.session.create({ data: { userId, refreshHash: hash, expiresAt, userAgent } })
  return { accessToken: signAccess(userId, email), refreshToken: raw }
}

export const authRouter = Router()

authRouter.post('/register', body(registerSchema), asyncHandler(async (req, res) => {
  const { name, email, password } = res.locals.body as z.infer<typeof registerSchema>
  const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
  if (exists) throw new HttpError(409, 'EMAIL_TAKEN', 'Пользователь с такой почтой уже есть')

  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
      settings: { create: {} },
      categories: { createMany: { data: DEFAULT_CATEGORIES.map(c => ({ ...c, isSystem: true })) } },
    },
  })

  const tokens = await issue(user.id, user.email, req.headers['user-agent'])
  send(res, 201, { user: publicUser(user), ...tokens })
}))

authRouter.post('/login', body(loginSchema), asyncHandler(async (req, res) => {
  const { email, password } = res.locals.body as z.infer<typeof loginSchema>
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Неверная почта или пароль')
  }
  const tokens = await issue(user.id, user.email, req.headers['user-agent'])
  send(res, 200, { user: publicUser(user), ...tokens })
}))

authRouter.post('/refresh', asyncHandler(async (req, res) => {
  const raw = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : ''
  if (!raw) throw new HttpError(400, 'NO_REFRESH', 'Не передан refresh-токен')

  const session = await prisma.session.findFirst({ where: { refreshHash: hashRefresh(raw) } })
  if (!session || session.expiresAt < new Date()) {
    throw new HttpError(401, 'REFRESH_EXPIRED', 'Сессия истекла, войдите снова')
  }

  await prisma.session.delete({ where: { id: session.id } })
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.userId } })
  const tokens = await issue(user.id, user.email, req.headers['user-agent'])
  send(res, 200, { user: publicUser(user), ...tokens })
}))

authRouter.post('/logout', asyncHandler(async (req, res) => {
  const raw = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : ''
  if (raw) await prisma.session.deleteMany({ where: { refreshHash: hashRefresh(raw) } })
  send(res, 200, { ok: true })
}))

const profileSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа').optional(),
  email: z.string().email('Некорректная почта').optional(),
})

authRouter.patch('/me', requireAuth, body(profileSchema), asyncHandler(async (req, res) => {
  const patch = res.locals.body as z.infer<typeof profileSchema>
  const userId = uid(req)

  if (patch.email) {
    const email = patch.email.toLowerCase()
    const busy = await prisma.user.findFirst({ where: { email, NOT: { id: userId } } })
    if (busy) throw new HttpError(409, 'EMAIL_TAKEN', 'Эта почта уже занята')
    patch.email = email
  }

  const user = await prisma.user.update({ where: { id: userId }, data: patch })
  send(res, 200, publicUser(user))
}))

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Введите текущий пароль'),
  newPassword: z.string().min(8, 'Минимум 8 символов'),
})

authRouter.patch('/password', requireAuth, body(passwordSchema), asyncHandler(async (req, res) => {
  const input = res.locals.body as z.infer<typeof passwordSchema>
  const user = await prisma.user.findUnique({ where: { id: uid(req) } })
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Пользователь не найден')

  const ok = await bcrypt.compare(input.currentPassword, user.passwordHash)
  if (!ok) throw new HttpError(400, 'WRONG_PASSWORD', 'Текущий пароль не подходит')

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(input.newPassword, 10) },
  })
  send(res, 200, { ok: true })
}))

authRouter.delete('/me', requireAuth, asyncHandler(async (req, res) => {
  const userId = uid(req)
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Пользователь не найден')
  // Демо-аккаунт не удаляем: на нём держится стенд.
  if (user.email === 'demo@balans.ru') {
    throw new HttpError(400, 'DEMO_ACCOUNT', 'Демонстрационный аккаунт удалить нельзя')
  }
  await prisma.user.delete({ where: { id: userId } })
  send(res, 200, { ok: true })
}))

authRouter.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: uid(req) } })
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Пользователь не найден')
  send(res, 200, publicUser(user))
}))
