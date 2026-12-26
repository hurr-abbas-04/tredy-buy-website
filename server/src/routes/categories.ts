import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Public: list active categories
router.get('/', async (_req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: { where: { status: 'PUBLISHED' } } } } },
    })
    res.json({ categories })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Public: category with products
router.get('/:slug/products', async (req, res) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
      include: {
        products: {
          where: { status: 'PUBLISHED' },
          include: { images: true, variants: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    })
    if (!category) {
      return res.status(404).json({ error: 'Category not found' })
    }
    res.json({ category })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: all categories
router.get('/admin/all', authenticate, requireAdmin, async (_req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    })
    res.json({ categories })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: create category
router.post('/admin', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, slug, description, sortOrder } = req.body
    const category = await prisma.category.create({
      data: { name, slug, description, sortOrder: sortOrder ? parseInt(sortOrder) : 0 },
    })
    res.status(201).json({ category })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: update category
router.put('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, slug, description, sortOrder, isActive } = req.body
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: { name, slug, description, sortOrder: sortOrder ? parseInt(sortOrder) : 0, isActive },
    })
    res.json({ category })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: delete category
router.delete('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } })
    res.json({ message: 'Category deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
