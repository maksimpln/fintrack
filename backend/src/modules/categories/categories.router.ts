import { Router } from 'express'
import { prisma } from '../../lib/prisma.js'
import { asyncHandler } from '../../lib/async.js'
import { send } from '../../lib/http.js'
import { requireAuth, uid } from '../../middleware/auth.js'

export const categoriesRouter = Router()
categoriesRouter.use(requireAuth)

categoriesRouter.get('/', asyncHandler(async (req, res) => {
  const items = await prisma.category.findMany({
    where: { userId: uid(req) },
    orderBy: [{ kind: 'asc' }, { name: 'asc' }],
  })
  send(res, 200, {
    data: items.map(c => ({ id: c.id, name: c.name, icon: c.icon, kind: c.kind })),
  })
}))
