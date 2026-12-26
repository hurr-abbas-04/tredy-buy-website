import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { formatPrice } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { CreditCard, Building2, ShieldCheck } from 'lucide-react'

export default function Checkout() {
  const { user } = useAuth()
  const { items, subtotal: cartSubtotal, clear } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    customerFullName: user?.firstName ? `${user.firstName} ${user.lastName || ''}` : '',
    customerEmail: user?.email || '',
    customerPhone: '',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryInstructions: '',
    paymentMethod: 'CASH_ON_DELIVERY',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState(0)

  const shipping = cartSubtotal >= 3000 || cartSubtotal === 0 ? 0 : 250
  const total = cartSubtotal - discount + shipping

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const validate = () => {
    if (!form.customerFullName.trim()) return 'Full name is required'
    if (!form.customerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) return 'Valid email is required'
    if (!form.customerPhone.trim()) return 'Phone is required'
    if (!form.deliveryAddress.trim()) return 'Delivery address is required'
    if (!form.deliveryCity.trim()) return 'City is required'
    return ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const validation = validate()
    if (validation) {
      setError(validation)
      return
    }
    if (items.length === 0) {
      navigate('/cart')
      return
    }

    setLoading(true)
    try {
      const data = await api.post('/orders', {
        ...form,
        items: items.map(i => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        couponCode: coupon || undefined,
      })

      sessionStorage.setItem('tredybuy_last_order', JSON.stringify(data.order))
      clear()
      navigate(`/checkout/confirmation/${data.order.orderNumber}`, { state: { order: data.order } })
    } catch (err: any) {
      setError(err.message || 'Checkout failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-display font-bold text-primary mb-8">Checkout</h1>

        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">{error}</div>}

        {items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-neutral-600 mb-4">Your cart is empty.</p>
            <Button asChild variant="secondary"><Link to="/shop">Continue Shopping</Link></Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
                <h2 className="text-lg font-semibold text-primary mb-4">Delivery Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input name="customerFullName" value={form.customerFullName} onChange={handleChange} placeholder="Full Name" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" />
                  <input name="customerEmail" type="email" value={form.customerEmail} onChange={handleChange} placeholder="Email" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" />
                  <input name="customerPhone" value={form.customerPhone} onChange={handleChange} placeholder="Phone Number" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" />
                  <input name="deliveryCity" value={form.deliveryCity} onChange={handleChange} placeholder="City" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" />
                  <textarea name="deliveryAddress" value={form.deliveryAddress} onChange={handleChange} placeholder="Complete Delivery Address" rows={3} className="col-span-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" />
                  <textarea name="deliveryInstructions" value={form.deliveryInstructions} onChange={handleChange} placeholder="Delivery Instructions (optional)" rows={2} className="col-span-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
                <h2 className="text-lg font-semibold text-primary mb-4">Payment Method</h2>
                <div className="space-y-3">
                  <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer ${form.paymentMethod === 'CASH_ON_DELIVERY' ? 'border-primary bg-primary/5' : 'border-neutral-200'}`}>
                    <input type="radio" name="paymentMethod" value="CASH_ON_DELIVERY" checked={form.paymentMethod === 'CASH_ON_DELIVERY'} onChange={handleChange} />
                    <CreditCard className="h-5 w-5 text-primary" />
                    <span>Cash on Delivery</span>
                  </label>
                  <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer ${form.paymentMethod === 'BANK_TRANSFER' ? 'border-primary bg-primary/5' : 'border-neutral-200'}`}>
                    <input type="radio" name="paymentMethod" value="BANK_TRANSFER" checked={form.paymentMethod === 'BANK_TRANSFER'} onChange={handleChange} />
                    <Building2 className="h-5 w-5 text-primary" />
                    <span>Bank Transfer</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-100 sticky top-24">
                <h3 className="text-lg font-semibold text-primary mb-4">Order Summary</h3>
                <div className="space-y-2 mb-4">
                  {items.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-neutral-600 truncate">{item.product.name} × {item.quantity}</span>
                      <span>{formatPrice(item.product.price * item.quantity)}</span>
                    </div>
                  ))}
                  {items.length > 5 && <p className="text-sm text-neutral-500">+{items.length - 5} more items</p>}
                </div>
                <div className="border-t border-neutral-200 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cartSubtotal)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
                  <div className="flex justify-between"><span>Shipping</span><span>{shipping > 0 ? formatPrice(shipping) : 'Free'}</span></div>
                  <div className="flex justify-between font-semibold pt-2"><span>Total</span><span className="text-primary">{formatPrice(total)}</span></div>
                </div>
                <div className="mb-4 mt-4">
                  <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm" />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Processing...' : 'Place Order'}
                </Button>
                <div className="flex items-center gap-2 mt-4 text-xs text-neutral-500">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span>Secure checkout. No payment is processed without verification.</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
