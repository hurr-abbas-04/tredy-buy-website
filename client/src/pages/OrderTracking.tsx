import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { formatPrice } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Search, Check, Truck } from 'lucide-react'

export default function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.get(`/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}&email=${encodeURIComponent(email)}`)
      setOrder(data.order)
    } catch (err: any) {
      setError(err.message || 'Order not found')
    } finally {
      setLoading(false)
    }
  }

  const steps = ['Order Placed', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered']

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-display font-bold text-primary mb-8">Track Your Order</h1>

        {!order ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft space-y-4">
              <h2 className="text-lg font-semibold text-primary">Order Details</h2>
              <input
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="Order Number (e.g. TB2406011234)"
                className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary"
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary"
                  required
                />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email (optional)"
                  type="email"
                  className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Tracking...' : 'Track Order'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-8">
            {error && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">{error}</div>}
            {error && !order && <Button onClick={() => { setOrder(null); setError('') }} variant="secondary">Try Again</Button>}
            {order && (
              <>
                <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
                  <h2 className="text-lg font-semibold text-primary mb-2">Order {order.orderNumber}</h2>
                  <p className="text-sm text-neutral-600 mb-6">Status: <span className="font-medium">{order.status.replace('_', ' ')}</span></p>
                  <div className="relative">
                    <div className="absolute top-1/2 left-0 right-0 h-1 bg-neutral-200 -translate-y-1/2"></div>
                    <div className="relative flex justify-between">
                      {steps.map((step, i) => {
                        const currentStep = steps.indexOf(order.status.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()))
                        const active = i <= currentStep
                        return (
                          <div key={i} className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${active ? 'bg-primary text-white' : 'bg-neutral-200 text-neutral-500'} relative z-10`}>
                              {active ? <Check className="h-4 w-4" /> : i + 1}
                            </div>
                            <span className="text-xs text-neutral-600 mt-2 text-center">{step}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
                  <h3 className="font-semibold text-primary mb-3">Order Details</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>Products:</strong> {order.items?.map((i: any) => i.name).join(', ') || 'N/A'}</p>
                    <p><strong>Address:</strong> {order.deliveryAddress}, {order.deliveryCity}</p>
                    <p><strong>Total:</strong> {formatPrice(order.total)}</p>
                    <p><strong>Payment:</strong> {order.paymentMethod?.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button onClick={() => { setOrder(null); setOrderNumber(''); setPhone(''); setEmail('') }} variant="secondary">
                    <Search className="mr-2 h-4 w-4" /> New Search
                  </Button>
                  <Button onClick={() => navigate('/shop')}>Continue Shopping</Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
