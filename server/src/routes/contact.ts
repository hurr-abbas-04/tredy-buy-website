import { Router } from 'express'
import { prisma } from '../db'

const router = Router()

router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' })
    }
    const contact = await prisma.contactMessage.create({ data: { name, email, subject, message } })
    res.status(201).json({ message: 'Message sent', contact })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: list messages
router.get('/admin', async (_req, res) => {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })
    res.json({ messages })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
