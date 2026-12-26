import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Public: visible coming soon products
router.get('/', async (_req, res) => {
  try {
    const items = await prisma.comingSoonProduct.findMany({
      where: { isVisibleHomepage: true },
      include: { category: true },
      orderBy: { sortOrder: 'asc', createdAt: 'desc' },
    })
    res.json({ items })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: all coming soon products
router.get('/admin', authenticate, requireAdmin, async (_req, res) => {
  try {
    const items = await prisma.comingSoonProduct.findMany({
      include: { category: true },
      orderBy: { sortOrder: 'asc', createdAt: 'desc' },
    })
    res.json({ items })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: create coming soon
router.post('/admin', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, slug, description, teaserImage, launchDate, isVisibleHomepage, categoryId, price, comparePrice, sortOrder } = req.body
    const item = await prisma.comingSoonProduct.create({
      data: {
        name,
        slug,
        description,
        teaserImage,
        launchDate: launchDate ? new Date(launchDate) : null,
        isVisibleHomepage: isVisibleHomepage === 'true',
        categoryId: categoryId || null,
        price: price ? parseFloat(price) : null,
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        sortOrder: sortOrder ? parseInt(sortOrder) : 0,
      },
    })
    res.status(201).json({ item })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: update coming soon
router.put('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const item = await prisma.comingSoonProduct.update({
      where: { id: req.params.id },
      data: req.body,
    })
    res.json({ item })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: delete coming soon
router.delete('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.comingSoonProduct.delete({ where: { id: req.params.id } })
    res.json({ message: 'Coming soon product deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: publish coming soon -> create Product
router.post('/admin/:id/publish', authenticate, requireAdmin, async (req, res) => {
  try {
    const cs = await prisma.comingSoonProduct.findUnique({ where: { id: req.params.id } })
    if (!cs) {
      return res.status(404).json({ error: 'Coming soon product not found' })
    }
    const product = await prisma.product.create({
      data: {
        name: cs.name || 'Upcoming Product',
        slug: cs.slug,
        description: cs.description,
        shortDescription: cs.description,
        sku: `CS-${cs.id.slice(0, 8)}`,
        status: 'PUBLISHED',
        price: cs.price || 0,
        comparePrice: cs.comparePrice || null,
        categoryId: cs.categoryId || null,
        stockQuantity: 10,
        isFeatured: true,
        isNewArrival: true,
        images: cs.teaserImage ? { create: [{ url: cs.teaserImage, isPrimary: true }] } : undefined,
      },
    })
    await prisma.comingSoonProduct.update({
      where: { id: req.params.id },
      data: { isPublished: true, productId: product.id },
    })
    res.json({ product })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
