import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { authenticate, generateToken, setAuthCookie, clearAuthCookie, requireAdmin } from '../middleware/auth'
import { prisma } from '../db'

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { email, passwordHash, firstName, lastName, phone },
    })

    const token = generateToken({ id: user.id, email: user.email, role: user.role })
    setAuthCookie(res, token)

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
      token,
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' })
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role, roleId: user.roleId })
    setAuthCookie(res, token)

    res.json({
      message: 'Login successful',
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
      token,
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Logout
router.post('/logout', (_req, res) => {
  clearAuthCookie(res)
  res.json({ message: 'Logged out' })
})

// Me
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, isEmailVerified: true, avatar: true, createdAt: true },
    })
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json({ user })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.json({ message: 'If the email exists, a reset link has been sent' })
    }
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' })
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExpiry: new Date(Date.now() + 60 * 60 * 1000) },
    })
    // In dev, log the token; in prod, send email
    if (process.env.EMAIL_DEV_MODE === 'true') {
      console.log(`[DEV] Password reset token for ${email}: ${token}`)
    }
    res.json({ message: 'If the email exists, a reset link has been sent' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body
    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' })
    }
    const user = await prisma.user.findFirst({
      where: { resetToken: token, resetTokenExpiry: { gt: new Date() } },
    })
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' })
    }
    const passwordHash = await bcrypt.hash(password, 12)
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExpiry: null },
    })
    res.json({ message: 'Password reset successful' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin login (separate endpoint for admin dashboard)
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@tredybuy.pk'
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345'

    if (email === adminEmail && password === adminPassword) {
      // Create or find admin user
      let admin = await prisma.user.findUnique({ where: { email } })
      if (!admin) {
        admin = await prisma.user.create({
          data: {
            email,
            passwordHash: await bcrypt.hash(password, 12),
            firstName: 'TredyBuy',
            lastName: 'Admin',
            role: 'ADMIN',
            isEmailVerified: true,
          },
        })
      }
      const token = generateToken({ id: admin.id, email: admin.email, role: admin.role })
      setAuthCookie(res, token)
      return res.json({ message: 'Admin login successful', user: { id: admin.id, email: admin.email, role: admin.role }, token })
    }

    // Also check regular users with ADMIN role
    const user = await prisma.user.findUnique({ where: { email } })
    if (user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')) {
      const valid = await bcrypt.compare(password, user.passwordHash)
      if (valid) {
        const token = generateToken({ id: user.id, email: user.email, role: user.role })
        setAuthCookie(res, token)
        return res.json({ message: 'Admin login successful', user: { id: user.id, email: user.email, role: user.role }, token })
      }
    }

    res.status(401).json({ error: 'Invalid admin credentials' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
