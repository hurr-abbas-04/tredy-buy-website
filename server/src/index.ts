import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import { prisma } from './db'
import authRoutes from './routes/auth'
import productRoutes from './routes/products'
import categoryRoutes from './routes/categories'
import cartRoutes from './routes/cart'
import wishlistRoutes from './routes/wishlist'
import orderRoutes from './routes/orders'
import couponRoutes from './routes/coupons'
import reviewRoutes from './routes/reviews'
import newsletterRoutes from './routes/newsletter'
import contactRoutes from './routes/contact'
import bannerRoutes from './routes/banners'
import adminRoutes from './routes/admin'
import comingSoonRoutes from './routes/coming-soon'
import errorHandler from './middleware/error'
import { authenticate } from './middleware/auth'

const app = express()
const PORT = process.env.PORT || 5000
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

app.set('trust proxy', 1)

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}))
app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
}))
app.use(cookieParser())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
})
app.use('/api/', apiLimiter)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'tredybuy-api', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/cart', authenticate, cartRoutes)
app.use('/api/wishlist', authenticate, wishlistRoutes)
app.use('/api/orders', authenticate, orderRoutes)
app.use('/api/coupons', couponRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/banners', bannerRoutes)
app.use('/api/coming-soon', comingSoonRoutes)
app.use('/api/admin', authenticate, adminRoutes)

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`TredyBuy API running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
})

export default app
