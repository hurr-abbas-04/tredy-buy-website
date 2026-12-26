import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useCart } from '../lib/cart'
import { useWish } from '../lib/wishlist'
import { formatPrice } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Heart, X } from 'lucide-react'

export default function Wishlist() {
  const { items: wishIds, toggle } = useWish()
  const { add: addToCart } = useCart()
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (wishIds.length === 0) {
      setProducts([])
      setLoading(false)
      return
    }
    loadProducts()
  }, [wishIds])

  async function loadProducts() {
    try {
      const data = await api.get('/products?limit=100')
      const all = data.items || []
      setProducts(all.filter((p: any) => wishIds.includes(p.id)))
    } catch (err) {
      console.error('Failed to load wishlist products', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-display font-bold text-primary mb-8">My Wishlist</h1>
        {products.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-neutral-700 mb-2">Your wishlist is empty</h2>
            <p className="text-neutral-500 mb-6">Save products you love for later.</p>
            <Button asChild><Link to="/shop">Browse Products</Link></Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product: any) => (
              <div key={product.id} className="group bg-white rounded-2xl border border-neutral-100 overflow-hidden shadow-soft">
                <div className="relative h-48 bg-neutral-100 overflow-hidden">
                  <img src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80'} alt={product.name} className="w-full h-full object-cover" />
                  <button onClick={() => toggle(product.id)} className="absolute top-3 right-3 p-2 rounded-full bg-white shadow-soft text-accent">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-4">
                  <Link to={`/shop/${product.slug}`} className="block">
                    <h3 className="font-semibold text-neutral-900 mb-1 line-clamp-1">{product.name}</h3>
                  </Link>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="font-bold text-primary">{formatPrice(product.price)}</span>
                    {product.comparePrice && (
                      <span className="text-xs text-neutral-400 line-through">{formatPrice(product.comparePrice)}</span>
                    )}
                  </div>
                  <Button size="sm" className="w-full" onClick={() => addToCart({ productId: product.id, quantity: 1 })}>
                    Add to Cart
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
