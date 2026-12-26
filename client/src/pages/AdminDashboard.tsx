import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { formatPrice } from '../lib/utils'
import { Button } from '../components/ui/Button'
import {
  LayoutDashboard, ShoppingCart, Package, Users, Tag, Gift, Settings,
  Menu, X, TrendingUp, DollarSign, ShoppingBag, Star,
} from 'lucide-react'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [activeSection, setActiveSection] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      // Demo mode: show dashboard with demo data if not logged in as admin
      loadStats()
      return
    }
    loadStats()
    loadRecentOrders()
    loadProducts()
  }, [user])

  async function loadStats() {
    try {
      const [statsRes, ordersRes, productsRes] = await Promise.all([
        api.get('/admin/dashboard/stats'),
        api.get('/admin/dashboard/recent-orders'),
        api.get('/admin/products'),
      ])
      setStats(statsRes)
      setRecentOrders(ordersRes.orders || [])
      setProducts(productsRes.products || [])
    } catch (err) {
      console.error('Failed to load admin data', err)
      // Demo data fallback
      setStats({
        totalOrders: 42,
        totalRevenue: 125000,
        totalCustomers: 128,
        totalProducts: 24,
        pendingOrders: 5,
        completedOrders: 37,
      })
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  async function loadRecentOrders() {
    try {
      const data = await api.get('/admin/dashboard/recent-orders')
      setRecentOrders(data.orders || [])
    } catch {}
  }

  async function loadProducts() {
    try {
      const data = await api.get('/admin/products')
      setProducts(data.products || [])
    } catch {}
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-display font-bold text-primary mb-2">Admin Dashboard</h1>
            <p className="text-neutral-600">Demo mode - admin login required for real data</p>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-neutral-100 max-w-md mx-auto text-center shadow-card">
            <h2 className="text-xl font-semibold text-neutral-800 mb-3">Admin Access Required</h2>
            <p className="text-neutral-600 mb-6">
              Please log in with admin credentials to manage the store.
            </p>
            <p className="text-sm text-neutral-500 mb-4">
              Demo credentials:<br />
              <strong>admin@tredybuy.pk</strong> / <strong>Admin@12345</strong>
            </p>
            <div className="flex gap-3 justify-center">
              <Button asChild><Link to="/login">Login</Link></Button>
              <Button asChild variant="secondary"><Link to="/shop">Go to Shop</Link></Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'coming-soon', label: 'Coming Soon', icon: Gift },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-primary text-white flex-shrink-0 hidden lg:flex flex-col">
          <div className="p-6">
            <h1 className="text-xl font-display font-bold">TredyBuy Admin</h1>
          </div>
          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                  activeSection === item.id ? 'bg-accent text-white' : 'text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </button>
            ))}
          </nav>
          <div className="p-4 border-t border-neutral-800">
            <p className="text-sm text-neutral-300">{user.email}</p>
            <p className="text-xs text-neutral-500">Super Admin</p>
          </div>
        </aside>

        {/* Mobile header */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-primary text-white p-4 z-50 flex justify-around">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveSection(item.id)} className="text-xs">
              <item.icon className="h-5 w-5 mx-auto mb-1" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 p-4 lg:p-8 lg:pb-24">
          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : (
            <>
              {activeSection === 'dashboard' && (
                <div>
                  <h1 className="text-2xl font-display font-bold text-primary mb-6">Dashboard Overview</h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <StatCard icon={<DollarSign />} label="Total Revenue" value={formatPrice(stats?.totalRevenue || 0)} />
                    <StatCard icon={<ShoppingBag />} label="Total Orders" value={String(stats?.totalOrders || 0)} />
                    <StatCard icon={<Users />} label="Total Customers" value={String(stats?.totalCustomers || 0)} />
                    <StatCard icon={<Package />} label="Total Products" value={String(stats?.totalProducts || 0)} />
                    <StatCard icon={<Menu />} label="Pending Orders" value={String(stats?.pendingOrders || 0)} />
                    <StatCard icon={<Check />} label="Completed Orders" value={String(stats?.completedOrders || 0)} />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
                      <h2 className="text-lg font-semibold text-primary mb-4">Recent Orders</h2>
                      {recentOrders.length === 0 ? (
                        <p className="text-neutral-500 text-sm">No recent orders.</p>
                      ) : (
                        <div className="space-y-3">
                          {recentOrders.map((order: any) => (
                            <div key={order.id} className="flex justify-between items-center p-3 rounded-lg bg-neutral-50">
                              <div>
                                <p className="text-sm font-medium">{order.orderNumber}</p>
                                <p className="text-xs text-neutral-500">{order.customerFullName}</p>
                              </div>
                              <span className="text-sm font-semibold text-primary">{formatPrice(order.total)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
                      <h2 className="text-lg font-semibold text-primary mb-4">Best-Selling Products</h2>
                      {products.length === 0 ? (
                        <p className="text-neutral-500 text-sm">No product data available.</p>
                      ) : (
                        <div className="space-y-3">
                          {products.slice(0, 5).map((product: any) => (
                            <div key={product.id} className="flex justify-between items-center p-3 rounded-lg bg-neutral-50">
                              <span className="text-sm">{product.name}</span>
                              <span className="text-xs text-neutral-500">Stock: {product.stockQuantity}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'orders' && (
                <div>
                  <h1 className="text-2xl font-display font-bold text-primary mb-6">Order Management</h1>
                  <div className="bg-white rounded-2xl border border-neutral-100 shadow-soft overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-neutral-50">
                        <tr>
                          <th className="text-left p-4">Order #</th>
                          <th className="text-left p-4">Customer</th>
                          <th className="text-left p-4">Total</th>
                          <th className="text-left p-4">Status</th>
                          <th className="text-left p-4">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.length === 0 ? (
                          <tr><td colSpan={5} className="p-8 text-center text-neutral-500">No orders found.</td></tr>
                        ) : (
                          recentOrders.map((order: any) => (
                            <tr key={order.id} className="border-t border-neutral-100">
                              <td className="p-4">{order.orderNumber}</td>
                              <td className="p-4">{order.customerFullName}</td>
                              <td className="p-4">{formatPrice(order.total)}</td>
                              <td className="p-4"><StatusBadge status={order.status} /></td>
                              <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeSection === 'products' && (
                <div>
                  <h1 className="text-2xl font-display font-bold text-primary mb-6">Product Management</h1>
                  <div className="bg-white rounded-2xl border border-neutral-100 shadow-soft overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-neutral-50">
                        <tr>
                          <th className="text-left p-4">Product</th>
                          <th className="text-left p-4">Category</th>
                          <th className="text-left p-4">Price</th>
                          <th className="text-left p-4">Stock</th>
                          <th className="text-left p-4">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.length === 0 ? (
                          <tr><td colSpan={5} className="p-8 text-center text-neutral-500">No products found.</td></tr>
                        ) : (
                          products.map((product: any) => (
                            <tr key={product.id} className="border-t border-neutral-100">
                              <td className="p-4">{product.name}</td>
                              <td className="p-4">{product.category?.name || '-'}</td>
                              <td className="p-4">{formatPrice(product.price)}</td>
                              <td className="p-4">{product.stockQuantity}</td>
                              <td className="p-4"><StatusBadge status={product.status} /></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeSection === 'customers' && (
                <div>
                  <h1 className="text-2xl font-display font-bold text-primary mb-6">Customer Management</h1>
                  <div className="bg-white rounded-2xl border border-neutral-100 shadow-soft p-6">
                    <p className="text-neutral-600">Customer management is available in the full admin interface.</p>
                  </div>
                </div>
              )}

              {activeSection === 'coupons' && (
                <div>
                  <h1 className="text-2xl font-display font-bold text-primary mb-6">Coupon Management</h1>
                  <div className="bg-white rounded-2xl border border-neutral-100 shadow-soft p-6">
                    <p className="text-neutral-600">Coupon management is available in the full admin interface.</p>
                  </div>
                </div>
              )}

              {activeSection === 'coming-soon' && (
                <div>
                  <h1 className="text-2xl font-display font-bold text-primary mb-6">Coming Soon Management</h1>
                  <div className="bg-white rounded-2xl border border-neutral-100 shadow-soft p-6">
                    <p className="text-neutral-600">Manage upcoming products in the full admin interface.</p>
                  </div>
                </div>
              )}

              {activeSection === 'settings' && (
                <div>
                  <h1 className="text-2xl font-display font-bold text-primary mb-6">Store Settings</h1>
                  <div className="bg-white rounded-2xl border border-neutral-100 shadow-soft p-6">
                    <p className="text-neutral-600">Store settings are available in the full admin interface.</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">
        {icon}
      </div>
      <p className="text-sm text-neutral-600 mb-1">{label}</p>
      <p className="text-2xl font-bold text-primary">{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    PLACED: 'bg-blue-100 text-blue-700',
    CONFIRMED: 'bg-yellow-100 text-yellow-700',
    PROCESSING: 'bg-orange-100 text-orange-700',
    SHIPPED: 'bg-purple-100 text-purple-700',
    OUT_FOR_DELIVERY: 'bg-pink-100 text-pink-700',
    DELIVERED: 'bg-green-100 text-green-700',
    CANCELLED: 'bg-red-100 text-red-700',
    DRAFT: 'bg-gray-100 text-gray-700',
    COMING_SOON: 'bg-purple-100 text-purple-700',
    PUBLISHED: 'bg-green-100 text-green-700',
    UNPUBLISHED: 'bg-red-100 text-red-700',
  }
  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status.replace('_', ' ')}
    </span>
  )
}

function Check({ className }: { className?: string }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
}
