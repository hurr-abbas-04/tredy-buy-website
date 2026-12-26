import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { formatPrice } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'

export default function Cart() {
  const { items, update, remove, clear } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    // noop - items loaded from context
  }, [])

  const subtotalCalc = items.reduce((sum, i) => sum + (i.product.price || 0) * i.quantity, 0)
  const shipping = subtotalCalc >= 3000 || subtotalCalc === 0 ? 0 : 250
  const total = subtotalCalc + shipping

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-display font-bold text-primary mb-8">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-neutral-700 mb-2">Your cart is empty</h2>
            <p className="text-neutral-500 mb-6">Add some products to get started.</p>
            <Button asChild><Link to="/shop">Continue Shopping</Link></Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 bg-white p-4 rounded-2xl border border-neutral-100 shadow-soft">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0">
                    <img src={item.product.images?.[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80'} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <Link to={`/shop/${item.product.slug}`} className="font-medium text-neutral-900 hover:text-primary">
                        {item.product.name}
                      </Link>
                      <button onClick={() => remove(item.id)} className="text-neutral-400 hover:text-accent">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-neutral-500 mb-3">{formatPrice(item.product.price)}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-neutral-200 rounded-lg">
                        <button onClick={() => update(item.id, item.quantity - 1)} className="px-3 py-1 hover:bg-neutral-100">
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <button onClick={() => update(item.id, item.quantity + 1)} className="px-3 py-1 hover:bg-neutral-100">
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <span className="font-semibold text-primary">{formatPrice((item.product.price || 0) * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => navigate('/shop')}>Continue Shopping</Button>
                <Button variant="outline" onClick={clear}>Clear Cart</Button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-100 sticky top-24">
                <h3 className="text-lg font-semibold text-primary mb-4">Order Summary</h3>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Subtotal</span>
                    <span>{formatPrice(subtotalCalc)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Shipping</span>
                    <span>{shipping > 0 ? formatPrice(shipping) : 'Free'}</span>
                  </div>
                </div>
                <div className="border-t border-neutral-200 pt-4 mb-4">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-primary">{formatPrice(total)}</span>
                  </div>
                </div>
                <Button className="w-full" onClick={() => navigate('/checkout')}>Proceed to Checkout</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
