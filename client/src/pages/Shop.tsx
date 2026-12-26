import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useCart } from '../lib/cart'
import { useWish } from '../lib/wishlist'
import { formatPrice, calculateDiscount } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Filter, ArrowLeft } from 'lucide-react'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'createdAt',
  })
  const [loading, setLoading] = useState(true)
  const { add: addToCart } = useCart()
  const { has: wishHas } = useWish()
  const navigate = useNavigate()

  useEffect(() => {
    loadCategories()
    loadProducts()
  }, [filters.category, filters.search, filters.minPrice, filters.maxPrice, filters.sort])

  async function loadCategories() {
    try {
      const data = await api.get('/categories')
      setCategories(data.categories || [])
    } catch {}
  }

  async function loadProducts() {
    try {
      const params = new URLSearchParams()
      if (filters.category) params.set('category', filters.category)
      if (filters.search) params.set('search', filters.search)
      if (filters.minPrice) params.set('minPrice', filters.minPrice)
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
      params.set('sort', filters.sort)
      params.set('order', 'desc')
      params.set('limit', '50')

      const data = await api.get(`/products?${params.toString()}`)
      setProducts(data.items || [])
    } catch (err) {
      console.error('Failed to load products', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    const params = new URLSearchParams(searchParams)
    params.set(key, value)
    setSearchParams(params)
  }

  const discount = (p: any) => calculateDiscount(p.price, p.comparePrice)

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-neutral-50 border-b border-neutral-200 px-4 py-3 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-neutral-500 hover:text-primary">
          <ArrowLeft className="h-5 w-5" /> Back
        </button>
        <div className="flex-1 max-w-md">
          <Filter className="h-4 w-4 text-neutral-400 mr-2" />
          <span className="text-sm font-medium text-neutral-600">Filters</span>
        </div>
        <div className="flex-1 max-w-md flex justify-end">
          <Sort className="h-4 w-4 text-neutral-400 mr-2" />
          <span className="text-sm font-medium text-neutral-600">Sort: {filters.sort}</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filters (mobile: hidden) */}
          <div className="hidden lg:col-span-3 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-soft">
              <h3 className="font-semibold text-primary mb-4">Category</h3>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <label key={cat.id} className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm text-neutral-700">{cat.name}</span>
                    <input
                      type="radio"
                      name="category"
                      checked={filters.category === cat.id}
                      onChange={() => handleFilterChange('category', cat.id)}
                      className="text-primary"
                    />
                  </label>
                ))}
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-soft">
              <h3 className="font-semibold text-primary mb-4">Price Range</h3>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  placeholder="Min"
                  className="px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:ring-2 focus:ring-primary"
                />
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  placeholder="Max"
                  className="px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-display font-bold text-primary">Products</h2>
              <p className="text-neutral-500">{products.length} results</p>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1,2,3,4,5,6,7,8].map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-neutral-500">No products found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ShopProductCard key={product.id} product={product} addToCart={addToCart} wishHas={wishHas} discount={discount(product)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden shadow-soft animate-pulse">
      <div className="h-48 bg-neutral-100" />
      <div className="p-4">
        <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2" />
        <div className="h-3 bg-neutral-200 rounded w-1/2 mb-3" />
        <div className="flex gap-2">
          <div className="h-8 bg-neutral-200 rounded flex-1" />
          <div className="h-8 bg-neutral-200 rounded w-1/3" />
        </div>
      </div>
    </div>
  )
}

function ShopProductCard({ product, addToCart, wishHas, discount }: { product: any; addToCart: any; wishHas: any; discount: number | null }) {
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
      </div>
      <div className="p-4">
        <Link to={`/shop/${product.slug}`} className="block">
          <h3 className="font-semibold text-neutral-900 mb-1 line-clamp-1">{product.name}</h3>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-bold text-primary">{formatPrice(product.price)}</span>
            {product.comparePrice && (
              <span className="text-xs text-neutral-400 line-through">{formatPrice(product.comparePrice)}</span>
            )}
          </div>
        </Link>
        <Button size="sm" className="w-full mt-3" onClick={() => addToCart({ productId: product.id, quantity: 1 })}>
          Add to Cart
        </Button>
      </div>
    </div>
  )
}
