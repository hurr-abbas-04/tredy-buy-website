import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Admin: list all products (any status) - MUST be before /:slug
router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true, brand: true, images: true, variants: true },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ products })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Public: list published products
router.get('/', async (req, res) => {
  try {
    const {
      page = 1, limit = 20, category, search, minPrice, maxPrice,
      brand, sort = 'createdAt', order = 'desc',
      featured, trending, newArrival,
    } = req.query

    const where: any = {
      status: 'PUBLISHED',
    }

    if (category) where.categoryId = category
    if (brand) where.brandId = brand
    if (featured === 'true') where.isFeatured = true
    if (trending === 'true') where.isTrending = true
    if (newArrival === 'true') where.isNewArrival = true
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
        { sku: { contains: search as string, mode: 'insensitive' } },
      ]
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {}
      if (minPrice !== undefined) where.price.gte = parseFloat(minPrice as string)
      if (maxPrice !== undefined) where.price.lte = parseFloat(maxPrice as string)
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: true, brand: true, images: true, variants: true, _count: { select: { reviews: true } } },
        orderBy: { [sort as string]: order },
        skip: (parseInt(page as string) - 1) * parseInt(limit as string),
        take: parseInt(limit as string),
      }),
      prisma.product.count({ where }),
    ])

    res.json({ items, total, page: parseInt(page as string), limit: parseInt(limit as string), totalPages: Math.ceil(total / parseInt(limit as string)) })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Public: single product
router.get('/:slug', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { category: true, brand: true, images: true, variants: true, reviews: { where: { isApproved: true }, include: { user: { select: { firstName: true, lastName: true } } } } },
    })
    if (!product || product.status !== 'PUBLISHED') {
      return res.status(404).json({ error: 'Product not found' })
    }
    res.json({ product })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: list all products (any status)
router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true, brand: true, images: true, variants: true },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ products })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: create product
router.post('/admin', authenticate, requireAdmin, async (req, res) => {
  try {
    const data = req.body
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        shortDescription: data.shortDescription,
        sku: data.sku,
        status: data.status || 'DRAFT',
        price: parseFloat(data.price),
        comparePrice: data.comparePrice ? parseFloat(data.comparePrice) : null,
        discountPercent: data.discountPercent ? parseInt(data.discountPercent) : 0,
        categoryId: data.categoryId || null,
        brandId: data.brandId || null,
        stockQuantity: parseInt(data.stockQuantity || '0'),
        lowStockThreshold: parseInt(data.lowStockThreshold || '5'),
        isFeatured: data.isFeatured === 'true',
        isTrending: data.isTrending === 'true',
        isNewArrival: data.isNewArrival === 'true',
        launchDate: data.launchDate ? new Date(data.launchDate) : null,
        shippingInfo: data.shippingInfo,
        returnInfo: data.returnInfo,
        specifications: data.specifications ? JSON.parse(data.specifications) : null,
        tags: data.tags ? JSON.parse(data.tags) : null,
      },
    })
    res.status(201).json({ product })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: update product
router.put('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const data = req.body
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        shortDescription: data.shortDescription,
        sku: data.sku,
        status: data.status,
        price: parseFloat(data.price),
        comparePrice: data.comparePrice ? parseFloat(data.comparePrice) : null,
        discountPercent: data.discountPercent ? parseInt(data.discountPercent) : 0,
        categoryId: data.categoryId || null,
        brandId: data.brandId || null,
        stockQuantity: parseInt(data.stockQuantity || '0'),
        lowStockThreshold: parseInt(data.lowStockThreshold || '5'),
        isFeatured: data.isFeatured === 'true',
        isTrending: data.isTrending === 'true',
        isNewArrival: data.isNewArrival === 'true',
        launchDate: data.launchDate ? new Date(data.launchDate) : null,
        shippingInfo: data.shippingInfo,
        returnInfo: data.returnInfo,
      },
    })
    res.json({ product })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: delete product
router.delete('/admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } })
    res.json({ message: 'Product deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
