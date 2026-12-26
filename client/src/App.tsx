import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import { CartProvider } from './lib/cart'
import { WishProvider } from './lib/wishlist'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import CustomerDashboard from './pages/CustomerDashboard'
import Wishlist from './pages/Wishlist'
import OrderTracking from './pages/OrderTracking'
import AdminDashboard from './pages/AdminDashboard'
import About from './pages/About'
import Contact from './pages/Contact'
import FAQ from './pages/FAQ'
import NotFound from './pages/NotFound'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Terms from './pages/Terms'
import ShippingPolicy from './pages/ShippingPolicy'
import ReturnPolicy from './pages/ReturnPolicy'

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'shop', Component: Shop },
      { path: 'shop/:slug', Component: ProductDetail },
      { path: 'cart', Component: Cart },
      { path: 'checkout', Component: Checkout },
      { path: 'checkout/confirmation/:orderNumber', Component: OrderConfirmation },
      { path: 'login', Component: Login },
      { path: 'register', Component: Register },
      { path: 'forgot-password', Component: ForgotPassword },
      { path: 'account', Component: CustomerDashboard },
      { path: 'wishlist', Component: Wishlist },
      { path: 'track-order', Component: OrderTracking },
      { path: 'about', Component: About },
      { path: 'contact', Component: Contact },
      { path: 'faq', Component: FAQ },
      { path: 'privacy-policy', Component: PrivacyPolicy },
      { path: 'terms', Component: Terms },
      { path: 'shipping-policy', Component: ShippingPolicy },
      { path: 'return-policy', Component: ReturnPolicy },
      { path: 'admin', Component: AdminDashboard },
      { path: '*', Component: NotFound },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishProvider>
          <RouterProvider router={router} />
        </WishProvider>
      </CartProvider>
    </AuthProvider>
  )
}
