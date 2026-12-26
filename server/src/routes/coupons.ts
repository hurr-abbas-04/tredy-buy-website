import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Public: validate coupon
router.post('/validate', async (req, res) => {
  try {
    const { code, orderValue } = req.body
    const coupon = await prisma.coupon.findUnique({ where: { code } })
    if (!coupon || !coupon.isActive) {
      return res.status(400).json({ error: 'Invalid coupon code' })
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Coupon expired' })
    }
    if (orderValue < coupon.minOrderValue) {
      return res.status(400).json({ error: `Minimum order value of ${coupon.minOrderValue} required` })
    }
    let discount = 0
    if (coupon.type === 'PERCENTAGE') {
      discount = Math.round((orderValue * coupon.value) / 100)
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount)
    } else {
      discount = Math.min(coupon.value, orderValue)
    }
    res.json({ coupon, discount })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: list coupons
router.get('/admin', authenticate, requireAdmin, async (_req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })
    res.json({ coupons })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: create coupon
router.post('/admin', authenticate, requireAdmin, async (req, res) => {
  try {
    const coupon = await prisma.coupon.create({ data: req.body })
    res.status(201).json({ coupon })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: update coupon
router.put('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const coupon = await prisma.coupon.update({ where: { id: req.params.id }, data: req.body })
    res.json({ coupon })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: delete coupon
router.delete('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.coupon.delete({ where: { id: req.params.id } })
    res.json({ message: 'Coupon deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
