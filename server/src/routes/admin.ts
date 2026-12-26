import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Admin dashboard stats
router.get('/dashboard/stats', authenticate, requireAdmin, async (_req, res) => {
  try {
    const [
      totalOrders, totalRevenue, totalCustomers, totalProducts,
      pendingOrders, completedOrders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.product.count(),
      prisma.order.count({ where: { status: 'ORDER_PLACED' } }),
      prisma.order.count({ where: { status: 'DELIVERED' } }),
    ])
    res.json({
      totalOrders,
      totalRevenue: totalRevenue._sum.total || 0,
      totalCustomers,
      totalProducts,
      pendingOrders,
      completedOrders,
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: recent orders
router.get('/dashboard/recent-orders', authenticate, requireAdmin, async (_req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })
    res.json({ orders })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: all orders
router.get('/orders', authenticate, requireAdmin, async (_req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { product: true } }, payment: true },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ orders })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: update order status
router.patch('/orders/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
    })
    res.json({ order })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: all customers
router.get('/customers', authenticate, requireAdmin, async (_req, res) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      include: { _count: { select: { orders: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ customers })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: all products (for management)
router.get('/products', authenticate, requireAdmin, async (_req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true, images: true, variants: true },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ products })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: store settings
router.get('/settings', authenticate, requireAdmin, async (_req, res) => {
  try {
    const settings = await prisma.storeSetting.findMany()
    res.json({ settings })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/settings', authenticate, requireAdmin, async (req, res) => {
  try {
    const { key, value, description } = req.body
    const setting = await prisma.storeSetting.upsert({
      where: { key },
      update: { value, description },
      create: { key, value, description },
    })
    res.json({ setting })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
