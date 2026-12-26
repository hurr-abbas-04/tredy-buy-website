import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()

// Public: track order (requires orderNumber + phone or email)
router.get('/track', async (req, res) => {
  try {
    const { orderNumber, phone, email } = req.query
    if (!orderNumber || (!phone && !email)) {
      return res.status(400).json({ error: 'Order number and phone or email required' })
    }
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber as string },
      include: { items: true },
    })
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }
    const matches = (phone && order.customerPhone === phone) || (email && order.customerEmail === email)
    if (!matches) {
      return res.status(403).json({ error: 'Order number and contact info do not match' })
    }
    res.json({ order })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Get user orders
router.get('/', authenticate, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.id },
      include: { items: { include: { product: true } }, payment: true },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ orders })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Get single order
router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: { include: { product: true } }, payment: true },
    })
    if (!order || (order.userId && order.userId !== req.user!.id)) {
      return res.status(404).json({ error: 'Order not found' })
    }
    res.json({ order })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Create order (checkout)
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      customerFullName, customerEmail, customerPhone,
      deliveryAddress, deliveryCity, deliveryInstructions,
      paymentMethod, couponCode, items,
    } = req.body

    let cartItems: any[] = []
    if (Array.isArray(items) && items.length > 0) {
      // Client-supplied item list; prices are recalculated server-side
      const ids = [...new Set(items.map((i: any) => i.productId))]
      const products = await prisma.product.findMany({
        where: { id: { in: ids }, status: 'PUBLISHED' },
        include: { variants: true },
      }) as any[]
      const productMap = new Map<string, any>(products.map((p: any) => [p.id, p]))
      for (const item of items) {
        const product = productMap.get(item.productId)
        if (!product) {
          return res.status(400).json({ error: `Product unavailable: ${item.productId}` })
        }
        if (!product.stockQuantity || product.stockQuantity < item.quantity) {
          return res.status(400).json({ error: `Insufficient stock for ${product.name}` })
        }
        cartItems.push({ productId: item.productId, variantId: item.variantId || null, quantity: item.quantity, product })
      }
    } else {
      cartItems = await prisma.cartItem.findMany({
        where: { userId: req.user!.id },
        include: { product: true, variant: true },
      })
    }

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' })
    }

    // Validate stock
    for (const item of cartItems) {
      if (item.product.stockQuantity < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${item.product.name}` })
      }
    }

    let subtotal = 0
    for (const item of cartItems) {
      subtotal += item.product.price * item.quantity
    }

    const shippingFee = 250
    const taxAmount = 0
    let discountAmount = 0

    let coupon = null
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({ where: { code: couponCode } })
      if (coupon && coupon.isActive) {
        if (coupon.expiresAt && coupon.expiresAt < new Date()) {
          return res.status(400).json({ error: 'Coupon expired' })
        }
        if (subtotal < coupon.minOrderValue) {
          return res.status(400).json({ error: `Minimum order value of ${coupon.minOrderValue} required` })
        }
        if (coupon.type === 'PERCENTAGE') {
          discountAmount = Math.round((subtotal * coupon.value) / 100)
        } else {
          discountAmount = Math.min(coupon.value, subtotal)
        }
      }
    }

    const total = subtotal + shippingFee + taxAmount - discountAmount
    const orderNumber = `TB${new Date().toISOString().slice(2, 10).replace(/-/g, '')}${Math.floor(1000 + Math.random() * 9000)}`

    const order = await prisma.$transaction(async (tx: any) => {
      const ord = await tx.order.create({
        data: {
          orderNumber,
          userId: req.user!.id,
          paymentMethod,
          subtotal,
          shippingFee,
          taxAmount,
          discountAmount,
          total,
          couponCode: couponCode || null,
          couponId: coupon?.id || null,
          customerFullName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          deliveryCity,
          deliveryInstructions,
        },
      })

      for (const item of cartItems) {
        await tx.orderItem.create({
          data: {
            orderId: ord.id,
            productId: item.productId,
            variantId: item.variantId || null,
            name: item.product.name,
            sku: item.product.sku,
            quantity: item.quantity,
            price: item.product.price,
            total: item.product.price * item.quantity,
          },
        })
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { decrement: item.quantity } },
        })
        await tx.inventory.create({
          data: {
            productId: item.productId,
            quantity: item.quantity,
            type: 'OUT',
            reference: ord.id,
            notes: 'Order fulfillment',
          },
        })
      }

      if (coupon) {
        await tx.coupon.update({ where: { id: coupon.id }, data: { usageCount: { increment: 1 } } })
      }

      await tx.payment.create({
        data: {
          orderId: ord.id,
          method: paymentMethod,
          status: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PENDING',
          amount: total,
        },
      })

      await tx.cartItem.deleteMany({ where: { userId: req.user!.id } })

      return ord
    })

    res.status(201).json({ order, message: 'Order created successfully' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
