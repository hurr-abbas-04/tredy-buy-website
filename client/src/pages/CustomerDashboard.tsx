import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { formatPrice } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { User, Package, Heart, LogOut, MapPin, Settings, Shield } from 'lucide-react'

export default function CustomerDashboard() {
  const { user, logout } = useAuth()
  const { add: addToCart } = useCart()
  const [orders, setOrders] = useState<any[]>([])
  const [wishlist, setWishlist] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'addresses' | 'settings' | 'wishlist'>('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [user])

  async function loadData() {
    try {
      const [ordersRes, wishlistRes] = await Promise.all([
        api.get('/orders'),
        api.get('/wishlist'),
      ])
      setOrders(ordersRes.orders || [])
      setWishlist(wishlistRes.items || [])
    } catch (err) {
      console.error('Failed to load dashboard data', err)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-20">
        <h1 className="text-2xl font-bold text-primary mb-2">Please log in to view your dashboard</h1>
        <Link to="/login" className="text-accent hover:underline mt-4">Go to Login</Link>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-3">
            <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                  {user.firstName?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">{user.firstName} {user.lastName}</p>
                  <p className="text-sm text-neutral-500">{user.email}</p>
                </div>
              </div>
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${activeTab === tab.id ? 'bg-white shadow-soft text-primary' : 'text-neutral-600 hover:bg-white'}`}
                  >
                    <tab.icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                ))}
              </nav>
              <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2 mt-6 text-sm text-accent hover:bg-neutral-100 rounded-lg">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>

          <div className="lg:col-span-9">
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
              {activeTab === 'overview' && (
                <>
                  <h2 className="text-xl font-display font-bold text-primary mb-6">Account Overview</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-neutral-50">
                      <p className="text-sm text-neutral-600 mb-1">Orders</p>
                      <p className="text-2xl font-bold text-primary">{orders.length}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-neutral-50">
                      <p className="text-sm text-neutral-600 mb-1">Wishlist Items</p>
                      <p className="text-2xl font-bold text-primary">{wishlist.length}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-neutral-50">
                      <p className="text-sm text-neutral-600 mb-1">Member Since</p>
                      <p className="text-2xl font-bold text-primary">
                        {new Date(new Date().getTime()).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </>
              )}
              {activeTab === 'orders' && (
                <>
                  <h2 className="text-xl font-display font-bold text-primary mb-6">Order History</h2>
                  {orders.length === 0 ? (
                    <p className="text-neutral-500">No orders yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order: any) => (
                        <div key={order.id} className="p-4 rounded-xl bg-neutral-50">
                          <div className="flex justify-between">
                            <span className="font-medium">{order.orderNumber}</span>
                            <span className="text-sm text-neutral-600">{formatPrice(order.total)}</span>
                          </div>
                          <p className="text-sm text-neutral-600">{order.status}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
              {activeTab === 'wishlist' && (
                <>
                  <h2 className="text-xl font-display font-bold text-primary mb-6">Wishlist</h2>
                  {wishlist.length === 0 ? (
                    <p className="text-neutral-500">Your wishlist is empty.</p>
                  ) : (
                    <div className="space-y-3">
                      {wishlist.map((item: any) => (
                        <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50">
                          <img src={item.product?.images?.[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&q=80'} alt={item.product?.name} className="w-12 h-12 rounded-lg object-cover" />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{item.product?.name}</p>
                            <p className="text-sm text-neutral-600">{formatPrice(item.product?.price || 0)}</p>
                          </div>
                          <Button size="sm" onClick={() => { addToCart({ productId: item.productId, quantity: 1, product: item.product }); loadData() }}>Add to Cart</Button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
              {activeTab === 'settings' && (
                <>
                  <h2 className="text-xl font-display font-bold text-primary mb-6">Account Settings</h2>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-neutral-50">
                      <Shield className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Account Status</p>
                        <p className="text-sm text-neutral-600">{user.isEmailVerified ? 'Email verified' : 'Email not verified'}</p>
                      </div>
                    </div>
                    <Link to="/track-order" className="flex items-center gap-3 p-4 rounded-xl bg-neutral-50">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Track an Order</p>
                        <p className="text-sm text-neutral-600">Use your order number and phone</p>
                      </div>
                    </Link>
                    <Button variant="secondary" onClick={logout}>Logout</Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
