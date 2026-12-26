import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useCart } from '../lib/cart'
import { useWish } from '../lib/wishlist'
import { formatPrice, calculateDiscount } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Star, ShoppingCart, Mail, Truck, ShieldCheck } from 'lucide-react'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState<any>(null)
  const [selectedVariant, setSelectedVariant] = useState<any>(null)
  const [quantity, setQuantity] = useState(1)
  const [reviews, setReviews] = useState<any[]>([])
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [loading, setLoading] = useState(true)
  const { add: addToCart } = useCart()
  const { toggle: toggleWish, has: wishHas } = useWish()

  useEffect(() => {
    loadProduct()
  }, [slug])

  async function loadProduct() {
    try {
      const data = await api.get(`/products/${slug}`)
      setProduct(data.product)
      setReviews(data.product.reviews || [])
    } catch (err) {
      console.error('Failed to load product', err)
    } finally {
      setLoading(false)
  }
  }

  const discount = product ? calculateDiscount(product.price, product.comparePrice) : null
  const finalPrice = selectedVariant ? product.price + (selectedVariant.priceAdjustment || 0) : product.price

  const isWish = product ? wishHas(product.id) : false

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  )

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center py-20 text-center">
      <h2 className="text-2xl font-bold text-primary mb-2">Product not found</h2>
      <Button asChild><Link to="/shop">Back to Shop</Link></Button>
    </div>
  )

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-white border-b border-neutral-100 px-4 py-3">
        <Link to="/shop" className="text-sm text-neutral-500 hover:text-primary flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </Link>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Gallery */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative h-64 rounded-2xl overflow-hidden bg-neutral-100 shadow-soft">
              <img
                src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discount && (
                <span className="absolute top-3 left-3 bg-accent text-white text-xs font-bold px-2 py-1 rounded">
                  -{discount}%
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.images?.slice(0, 4).map((img: any, i: number) => (
                <img
                  key={i}
                  src={img.url}
                  alt={product.name}
                  className="w-full h-16 object-cover rounded-lg border border-neutral-200 hover:border-primary cursor-pointer"
                />
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-bold text-primary tracking-wider uppercase">{product.category?.name || 'Product'}</span>
              {product.discountPercent && (
                <span className="text-xs font-bold text-accent">-{product.discountPercent}%</span>
              )}
            </div>
            <h1 className="text-3xl font-display font-bold text-neutral-900">{product.name}</h1>
            <div className="flex items-center gap-2 text-sm">
              <Star className="h-4 w-4 text-accent" />
              <span className="text-neutral-600">4.5 ({product._count?.reviews || 0} reviews)</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-primary">{formatPrice(finalPrice)}</span>
              {product.comparePrice && (
                <span className="text-lg text-neutral-400 line-through">{formatPrice(product.comparePrice)}</span>
              )}
            </div>
            <p className="text-neutral-600 leading-relaxed">{product.shortDescription || product.description}</p>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-100">
                <h4 className="font-semibold text-primary mb-3">Select Variant</h4>
                <div className="grid grid-cols-2 gap-3">
                  {product.variants.map((v: any) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                        selectedVariant?.id === v.id
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:border-primary'
                      }`}
                    >
                      {v.name}: {v.value}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <label className="font-medium text-neutral-700">Quantity</label>
              <div className="flex items-center border border-neutral-200 rounded-xl">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-neutral-100"
                >−</button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-12 text-center border-y border-neutral-200 text-sm focus:outline-none"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 hover:bg-neutral-100"
                >+</button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button size="lg" className="flex-1" onClick={() => {
                addToCart({ productId: product.id, variantId: selectedVariant?.id || null, quantity })
                navigate('/cart')
              }}>
                <ShoppingCart className="h-5 w-5 mr-2" /> Add to Cart
              </Button>
              <Button variant="accent" size="lg" className="flex-1" onClick={() => {
                addToCart({ productId: product.id, variantId: selectedVariant?.id || null, quantity })
                navigate('/checkout')
              }}>
                Buy Now
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-neutral-600">
                <Truck className="h-4 w-4 text-primary" />
                <span>Free delivery on orders above PKR 3,000</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-600">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>Easy returns within 7 days</span>
              </div>
            </div>

            {/* Description */}
            <div className="border-t border-neutral-100 pt-6">
              <h4 className="font-semibold text-primary mb-3">Product Details</h4>
              <p className="text-neutral-600 leading-relaxed">{product.description || 'No additional details available.'}</p>
            </div>

            {/* Specs */}
            {product.specifications && (
              <div className="border-t border-neutral-100 pt-6">
                <h4 className="font-semibold text-primary mb-3">Specifications</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {Object.entries(product.specifications as any).map(([key, value]) => (
                    <div key={key} className="flex justify-between border-b border-neutral-100 pb-2">
                      <span className="text-neutral-600">{key}</span>
                      <span className="text-neutral-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="py-12 bg-neutral-50 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl font-display font-bold text-primary mb-6">Customer Reviews</h3>
          <div className="space-y-4">
            {reviews.length > 0 ? (
              reviews.map((r) => (
                <div key={r.id} className="bg-white p-4 rounded-xl border border-neutral-100">
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-neutral-800">{r.user?.firstName || 'Customer'}</span>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map((star) => (
                        <Star key={star} className={`h-4 w-4 ${star <= r.rating ? 'text-accent' : 'text-neutral-200'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600">{r.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-neutral-500 text-center">No reviews yet. Be the first to review this product.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

import { ArrowLeft } from 'lucide-react'
