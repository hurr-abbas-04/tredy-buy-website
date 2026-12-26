import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Get cart items for user
router.get('/', authenticate, async (req, res) => {
  try {
    const items = await prisma.cartItem.findMany({
      where: { userId: req.user!.id },
      include: { product: { include: { images: true, variants: true } }, variant: true },
    })
    res.json({ items })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Add to cart
router.post('/', authenticate, async (req, res) => {
  try {
    const { productId, variantId, quantity = 1 } = req.body
    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product || product.status !== 'PUBLISHED') {
      return res.status(400).json({ error: 'Product not available' })
    }
    if (product.stockQuantity < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' })
    }

    const existing = await prisma.cartItem.findFirst({
      where: { userId: req.user!.id, productId, variantId: variantId || null },
    })

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      })
    } else {
      await prisma.cartItem.create({
        data: { userId: req.user!.id, productId, variantId: variantId || null, quantity },
      })
    }

    res.json({ message: 'Added to cart' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Update cart item quantity
router.patch('/:id', authenticate, async (req, res) => {
  try {
    const { quantity } = req.body
    const item = await prisma.cartItem.findUnique({ where: { id: req.params.id } })
    if (!item || item.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Cart item not found' })
    }
    if (quantity < 1) {
      await prisma.cartItem.delete({ where: { id: req.params.id } })
    } else {
      await prisma.cartItem.update({ where: { id: req.params.id }, data: { quantity } })
    }
    res.json({ message: 'Cart updated' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Remove cart item
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const item = await prisma.cartItem.findUnique({ where: { id: req.params.id } })
    if (!item || item.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Cart item not found' })
    }
    await prisma.cartItem.delete({ where: { id: req.params.id } })
    res.json({ message: 'Removed from cart' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Clear cart
router.delete('/', authenticate, async (req, res) => {
  try {
    await prisma.cartItem.deleteMany({ where: { userId: req.user!.id } })
    res.json({ message: 'Cart cleared' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
