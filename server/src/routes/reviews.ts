import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Public: list approved reviews for a product
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { productId: req.params.productId, isApproved: true },
      include: { user: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ reviews })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Customer: create review
router.post('/', authenticate, async (req, res) => {
  try {
    const { productId, rating, title, comment } = req.body
    const review = await prisma.review.create({
      data: { productId, userId: req.user!.id, rating: parseInt(rating), title, comment, isVerified: false, isApproved: false },
      include: { user: { select: { firstName: true, lastName: true } } },
    })
    res.status(201).json({ review, message: 'Review submitted for moderation' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: list all reviews (for moderation)
router.get('/admin/all', authenticate, async (_req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      include: { product: { select: { name: true } }, user: { select: { firstName: true, lastName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ reviews })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: approve/reject review
router.patch('/admin/:id', authenticate, async (req, res) => {
  try {
    const { isApproved } = req.body
    const review = await prisma.review.update({ where: { id: req.params.id }, data: { isApproved } })
    res.json({ review })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
