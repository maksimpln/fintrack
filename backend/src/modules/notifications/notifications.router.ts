import { Router } from 'express'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { notFound, send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'

export const notificationsRouter = Router()
notificationsRouter.use(requireAuth)

notificationsRouter.get('/', asyncHandler(async (req, res) => {
  const items = await prisma.notification.findMany({
    where: { userId: uid(req) }, orderBy: { createdAt: 'desc' }, take: 50,
  })
  send(res, 200, {
    items: items.map(n => ({
      id: n.id, type: n.type, title: n.title, body: n.body, isRead: n.isRead,
      time: n.createdAt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    })),
    unread: items.filter(n => !n.isRead).length,
  })
}))

notificationsRouter.post('/read-all', asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: uid(req) }, data: { isRead: true } })
  send(res, 200, { ok: true })
}))

notificationsRouter.post('/:id/read', asyncHandler(async (req, res) => {
  const found = await prisma.notification.findFirst({
    where: { id: req.params.id, userId: uid(req) },
  })
  if (!found) throw notFound('Уведомление')
  const item = await prisma.notification.update({ where: { id: found.id }, data: { isRead: true } })
  send(res, 200, { data: { id: item.id, isRead: item.isRead } })
}))
