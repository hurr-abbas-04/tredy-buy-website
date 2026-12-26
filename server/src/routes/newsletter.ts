import { Router } from 'express'
import { prisma } from '../db'

const router = Router()

// Subscribe
router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body
    if (!email) {
      return res.status(400).json({ error: 'Email is required' })
    }
    const token = require('crypto').randomBytes(32).toString('hex')
    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { status: 'ACTIVE', unsubscribedAt: null, token },
      create: { email, token },
    })
    res.json({ message: 'Subscribed successfully', email: subscriber.email })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Unsubscribe
router.post('/unsubscribe', async (req, res) => {
  try {
    const { email, token } = req.body
    await prisma.newsletterSubscriber.updateMany({
      where: { email, token },
      data: { status: 'UNSUBSCRIBED', unsubscribedAt: new Date() },
    })
    res.json({ message: 'Unsubscribed successfully' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: list subscribers
router.get('/admin', async (_req, res) => {
  try {
    const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { subscribedAt: 'desc' } })
    res.json({ subscribers })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
