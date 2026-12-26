import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Public: active banners
router.get('/', async (req, res) => {
  try {
    const { position } = req.query
    const where: any = { isActive: true }
    if (position) where.position = position
    const now = new Date()
    where.AND = [
      { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
      { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
    ]
    const banners = await prisma.banner.findMany({ where, orderBy: { sortOrder: 'asc' } })
    res.json({ banners })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: all banners
router.get('/admin', authenticate, requireAdmin, async (_req, res) => {
  try {
    const banners = await prisma.banner.findMany({ orderBy: [{ position: 'asc' }, { sortOrder: 'asc' }] })
    res.json({ banners })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: create banner
router.post('/admin', authenticate, requireAdmin, async (req, res) => {
  try {
    const banner = await prisma.banner.create({ data: req.body })
    res.status(201).json({ banner })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: update banner
router.put('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const banner = await prisma.banner.update({ where: { id: req.params.id }, data: req.body })
    res.json({ banner })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: delete banner
router.delete('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.banner.delete({ where: { id: req.params.id } })
    res.json({ message: 'Banner deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
