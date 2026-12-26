import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Get wishlist
router.get('/', authenticate, async (req, res) => {
  try {
    const items = await prisma.wishlist.findMany({
      where: { userId: req.user!.id },
      include: { product: { include: { images: true } } },
    })
    res.json({ items })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Add to wishlist
router.post('/', authenticate, async (req, res) => {
  try {
    const { productId } = req.body
    const existing = await prisma.wishlist.findFirst({
      where: { userId: req.user!.id, productId },
    })
    if (existing) {
      return res.status(409).json({ error: 'Already in wishlist' })
    }
    await prisma.wishlist.create({ data: { userId: req.user!.id, productId } })
    res.json({ message: 'Added to wishlist' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Remove from wishlist
router.delete('/:productId', authenticate, async (req, res) => {
  try {
    await prisma.wishlist.deleteMany({
      where: { userId: req.user!.id, productId: req.params.productId },
    })
    res.json({ message: 'Removed from wishlist' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
