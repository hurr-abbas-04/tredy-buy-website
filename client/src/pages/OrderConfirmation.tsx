import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { formatPrice } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { CircleCheck, Package, Truck } from 'lucide-react'

export default function OrderConfirmation() {
  const { orderNumber } = useParams()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem('tredybuy_last_order')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.orderNumber === orderNumber) {
          setOrder(parsed)
          setLoading(false)
          return
        }
      } catch {}
    }
    if (orderNumber) loadOrder()
  }, [orderNumber])

  async function loadOrder() {
    try {
      const data = await api.get(`/orders/track?orderNumber=${orderNumber}`)
      setOrder(data.order)
    } catch (err) {
      console.error('Failed to load order', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>

  if (!order) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-bold text-primary mb-2">Order not found</h1>
      <Link to="/shop" className="text-accent hover:underline mt-4">Continue shopping</Link>
    </div>
  )

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CircleCheck className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-display font-bold text-primary mb-2">Order Confirmed!</h1>
          <p className="text-neutral-600">Thank you for your purchase. Your order number is <span className="font-semibold">{order.orderNumber}</span></p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft mb-8">
          <h2 className="text-lg font-semibold text-primary mb-4">Order Summary</h2>
          <div className="space-y-3">
            {(order.items || []).map((item: any) => (
              <div key={item.id} className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-neutral-100 flex items-center justify-center text-sm text-neutral-500">
                  <Package className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-neutral-900">{item.name}</p>
                  <p className="text-sm text-neutral-500">Quantity: {item.quantity}</p>
                </div>
                <p className="font-semibold text-primary">{formatPrice(Number(item.total))}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-200 mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(Number(order.subtotal))}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{Number(order.shippingFee) > 0 ? formatPrice(Number(order.shippingFee)) : 'Free'}</span></div>
            {Number(order.discountAmount) > 0 && (
              <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(Number(order.discountAmount))}</span></div>
            )}
            <div className="flex justify-between font-semibold"><span>Total</span><span>{formatPrice(Number(order.total))}</span></div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-100">
            <h3 className="font-semibold text-primary mb-2 flex items-center gap-2"><Truck className="h-4 w-4" /> Delivery Address</h3>
            <p className="text-sm text-neutral-600">{order.customerFullName}</p>
            <p className="text-sm text-neutral-600">{order.deliveryAddress}</p>
            <p className="text-sm text-neutral-600">{order.deliveryCity}</p>
            <p className="text-sm text-neutral-600">{order.customerPhone}</p>
          </div>
          <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-100">
            <h3 className="font-semibold text-primary mb-2 flex items-center gap-2"><Package className="h-4 w-4" /> Order Status</h3>
            <p className="text-sm text-neutral-600">{String(order.status).replace('_', ' ')}</p>
            <p className="text-sm text-neutral-600">Payment: {String(order.paymentStatus)}</p>
          </div>
        </div>

        <div className="mt-8 flex gap-3 justify-center">
          <Button asChild variant="secondary"><Link to="/track-order">Track Order</Link></Button>
          <Button asChild><Link to="/shop">Continue Shopping</Link></Button>
        </div>
      </div>
    </div>
  )
}
