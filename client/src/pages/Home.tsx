import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useCart } from '../lib/cart'
import { useWish } from '../lib/wishlist'
import { formatPrice, calculateDiscount } from '../lib/utils'
import { ArrowRight, Mail, ChevronRight, Star, Clock, Bell } from 'lucide-react'
import { Button } from '../components/ui/Button'

export default function Home() {
  const [banners, setBanners] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [comingSoon, setComingSoon] = useState<any[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [loading, setLoading] = useState(true)
  const { add: addToCart } = useCart()
  const { toggle: toggleWish, has: wishHas } = useWish()
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [bannersRes, categoriesRes, productsRes, comingSoonRes, reviewsRes] = await Promise.all([
        api.get('/banners?position=hero'),
        api.get('/categories'),
        api.get('/products?limit=8&trending=true'),
        api.get('/coming-soon'),
        api.get('/reviews/product/placeholder'), // will return empty, we use seed reviews
      ])
      setBanners(bannersRes.banners || [])
      setCategories(categoriesRes.categories || [])
      setProducts(productsRes.items || [])
      setComingSoon(comingSoonRes.items || [])
    } catch (err) {
      console.error('Failed to load homepage data', err)
    } finally {
      setLoading(false)
    }
  }

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/newsletter/subscribe', { email: newsletterEmail })
      setNewsletterStatus('success')
    } catch {
      setNewsletterStatus('error')
    }
  }

  const handleAddToCart = (product: any) => {
    addToCart({ productId: product.id, quantity: 1, product })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const heroBanner = banners.find(b => b.position === 'hero')

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?w=1200&q=80')] bg-cover bg-center" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-accent text-white text-xs font-bold mb-4 animate-fade-in">
              New arrivals this week
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white leading-tight mb-6 animate-slide-up">
              {heroBanner?.title || 'Discover What\'s Trending'}
            </h1>
            <p className="text-neutral-200 text-lg md:text-xl mb-8 max-w-lg animate-slide-up" style={{ animationDelay: '0.1s' }}>
              {heroBanner?.subtitle || 'Explore exciting finds, discover products you\'ll love, and stay ahead with TredyBuy.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Button size="lg" asChild>
                <Link to="/shop">Explore Products <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="#coming-soon">Discover What\'s Coming <Clock className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-primary mb-3">Explore Categories</h2>
            <p className="text-neutral-600">Find something interesting in every collection.</p>
          </div>
          {categories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.id}`}
                  className="group block p-6 rounded-2xl border border-neutral-100 bg-neutral-50 hover:bg-primary hover:text-white transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-white/50 mb-3 group-hover:bg-accent transition-colors flex items-center justify-center">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                    </svg>
                  </div>
                  <h3 className="font-semibold group-hover:text-white transition-colors">{cat.name}</h3>
                  <p className="text-xs opacity-70 group-hover:text-white/90 transition-colors">{cat._count?.products || 0} products</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-neutral-400">
              <p>No categories available yet. Check back soon.</p>
            </div>
          )}
        </div>
      </section>

      {/* Trending Products */}
      <section id="trending" className="py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-display font-bold text-primary">Trending Products</h2>
              <p className="text-neutral-600">Discover the products everyone is excited about.</p>
            </div>
            <Link to="/shop" className="text-sm text-accent font-medium hover:underline">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Coming Soon Section */}
      <section id="coming-soon" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-primary">Coming Soon</h2>
            <p className="text-neutral-600">Something exciting is on its way. Stay tuned for our upcoming products and latest discoveries.</p>
          </div>
          {comingSoon.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {comingSoon.map((item) => (
                <ComingSoonCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-neutral-400">
              <p>No upcoming products at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose TredyBuy */}
      <section className="py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: 'Carefully Selected Products', desc: 'We curate only trendy, useful, and exciting items. Not a marketplace that sells everything.' },
              { title: 'Trendy Discoveries', desc: 'Stay ahead with the latest finds that customers love and talk about.' },
              { title: 'Convenient Shopping', desc: 'Easy browsing, secure checkout, and fast delivery across Pakistan.' },
              { title: 'Customer Support', desc: 'Dedicated support for all your shopping needs and order tracking.' },
            ].map((benefit, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
                <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center mb-4">
                  <Star className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-primary mb-2">{benefit.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-primary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-display font-bold text-white mb-4">Stay in the Loop.</h2>
          <p className="text-neutral-200 mb-8">Be the first to discover new arrivals, trending finds, and exciting upcoming launches.</p>
          <form onSubmit={handleNewsletter} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <Button type="submit" size="sm">
              {newsletterStatus === 'success' ? 'Subscribed!' : 'Subscribe'}
            </Button>
            {newsletterStatus === 'success' && (
              <p className="text-xs text-green-200 mt-2 text-left">You're subscribed. You can unsubscribe anytime.</p>
            )}
          </form>
        </div>
      </section>
    </div>
  )
}

function ProductCard({ product }: { product: any }) {
  const { add: addToCart } = useCart()
  const { toggle: toggleWish, has: wishHas } = useWish()
  const discount = calculateDiscount(product.price, product.comparePrice)
  const isWish = wishHas(product.id)

  return (
    <div className="group bg-white rounded-2xl border border-neutral-100 overflow-hidden shadow-soft hover:shadow-card transition-all duration-300">
      <div className="relative h-48 bg-neutral-100 overflow-hidden">
        <img
          src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {discount && (
          <span className="absolute top-3 left-3 bg-accent text-white text-xs font-bold px-2 py-1 rounded">
            -{discount}%
          </span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); toggleWish(product.id) }}
          className={`absolute top-3 right-3 p-2 rounded-full bg-white shadow-soft transition-colors ${isWish ? 'text-accent' : 'text-neutral-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>
      <div className="p-4">
        <Link to={`/shop/${product.slug}`} className="block">
          <h3 className="font-semibold text-neutral-900 mb-1 line-clamp-1">{product.name}</h3>
          <p className="text-xs text-neutral-500 mb-3">{product.shortDescription || ''}</p>
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-primary">{formatPrice(product.price)}</span>
            {product.comparePrice && (
              <span className="text-xs text-neutral-400 line-through">{formatPrice(product.comparePrice)}</span>
            )}
          </div>
        </Link>
        <div className="flex gap-2 mt-4">
          <Button size="sm" variant="outline" onClick={() => addToCart({ productId: product.id, quantity: 1, product })}>
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}

function ComingSoonCard({ item }: { item: any }) {
  const launchDate = item.launchDate ? new Date(item.launchDate) : null
  return (
    <div className="bg-neutral-50 rounded-2xl border border-neutral-100 overflow-hidden p-6 shadow-soft">
      <div className="h-40 bg-neutral-100 rounded-xl overflow-hidden mb-4 flex items-center justify-center">
        <img src={item.teaserImage || 'https://images.unsplash.com/photo-1557581917-b880aed3a98c?w=400&q=80'} alt={item.name || 'Coming Soon'} className="w-full h-full object-cover" />
      </div>
      <span className="inline-block px-2 py-1 text-xs font-bold bg-primary text-white rounded mb-2 block">Coming Soon</span>
      <h3 className="font-semibold text-primary mb-1">{item.name || 'Upcoming Product'}</h3>
      <p className="text-xs text-neutral-600 mb-3 line-clamp-2">{item.description || ''}</p>
      {launchDate && (
        <div className="flex items-center gap-1 text-sm text-neutral-600 mb-3">
          <Clock className="h-4 w-4" /> Expected {launchDate.toLocaleDateString()}
        </div>
      )}
      <Button size="sm" variant="secondary" disabled>
        Notify Me
      </Button>
    </div>
  )
}
