import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { useCart } from '../../lib/cart'
import { useWish } from '../../lib/wishlist'
import { Logo } from '../ui/Logo'
import { Button } from '../ui/Button'
import { Search } from '../ui/Search'
import { AnnouncementBar } from '../store/AnnouncementBar'
import { NavMobile } from '../store/NavMobile'

export default function Layout() {
  const location = useLocation()
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const { items: wishItems } = useWish()

  const navLinks = [
    { name: 'Home', to: '/' },
    { name: 'Shop', to: '/shop' },
    { name: 'Categories', to: '/shop' },
    { name: 'New Arrivals', to: '/shop?newArrival=true' },
    { name: 'Coming Soon', to: '#coming-soon' },
    { name: 'About Us', to: '/about' },
    { name: 'Contact', to: '/contact' },
  ]

  return (
    <div className="flex flex-col min-h-screen">
      <AnnouncementBar />
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Logo />
            </div>

            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.to}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === link.to || (link.to !== '/' && location.pathname.startsWith(link.to))
                      ? 'text-primary'
                      : 'text-neutral-700 hover:text-primary'
                  }`}
                >
                  {link.name}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <Search />
              <a href="/wishlist" className="relative p-2 text-neutral-700 hover:text-accent transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {wishItems.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full"></span>
                )}
              </a>
              <a href="/cart" className="relative p-2 text-neutral-700 hover:text-accent transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4m0 0a2 2 0 100 4m-6 8a2 2 0 11-4 0 2 2 0 004 0zM17 16l-2.3M17 16l-2.3" />
                </svg>
                {itemCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full"></span>
                )}
              </a>
              {user ? (
                <div className="flex items-center gap-2 pl-4 border-l border-neutral-200">
                  <span className="text-sm text-neutral-600 hidden sm:block">{user.firstName}</span>
                  <button onClick={logout} className="text-sm text-accent hover:underline">Logout</button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" asChild>
                    <a href="/login">Login</a>
                  </Button>
                  <Button size="sm" asChild>
                    <a href="/register">Join</a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
        <NavMobile navLinks={navLinks} user={user} logout={logout} />
      </nav>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-primary text-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div className="lg:col-span-2">
              <Logo className="h-10 text-white mb-4" />
              <p className="text-neutral-300 text-sm leading-relaxed max-w-xs">
                TredyBuy is your destination for carefully selected trendy products. Discover exciting finds, new arrivals, and upcoming launches.
              </p>
              <div className="flex gap-4 mt-6">
                <a href="#" className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center hover:bg-accent transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.209-7.719-2.478-7.719-4.72 0-.825.21-1.61.57-2.362-1.323.254-2.252.793-2.562 1.485-.235-.084-.48-.15-.73-.185a4.49 4.49 0 00-1.398 2.472c0 1.561 1.009 3.589 2.61 4.704-.937-.336-1.956-.6-3.02-.6-.234 0-.463.018-.693.068a4.49 4.49 0 001.446 1.903c0 .022.006.043.006.065 0 3.61 2.52 6.636 5.848 7.096-1.239.354-2.552.571-3.925.571-.957 0-1.886-.123-2.757-.334.794 2.348 2.602 4.056 5.086 4.105-2.488 1.943-5.69 3.176-9.19 3.176-.594 0-1.177-.047-1.757-.132.602 1.848 1.943 3.094 3.844 3.136-1.182.77-2.6 1.2-4.12 1.2a6.5 6.5 0 01-3.923-.987c.248 1.193.86 2.245 1.646 3.057-3.84-.527-6.73-3.72-6.73-7.616 0-2.09 1.133-3.96 2.86-5.238 1.607-1.787 3.846-2.786 6.24-2.786 1.248 0 2.399.376 3.393 1.063a13.1 13.1 0 00-4.956 1.643c-.957-.575-1.56-1.527-1.56-2.616 0-.611.206-1.202.572-1.747C1.342 15.286 4.293 18.895 8.684 19.55c-.777-.382-1.32-1.08-1.532-1.942.764 2.19 3.367 3.65 5.88 3.65a11.4 11.4 0 002.592-.337c-1.773 1.268-4.005 2.012-6.428 2.012-.42 0-.836-.03-1.246-.086 1.788 1.476 4.033 2.34 6.457 2.34a11.7 11.7 0 002.247-.184c-1.425 1.158-3.252 1.846-5.203 1.846-.488 0-.972-.04-1.452-.114 1.96 1.557 4.522 2.465 7.257 2.465 2.298 0 4.436-.757 6.173-2.076-.587 1.853-1.853 3.37-3.748 3.37-.247 0-.491-.02-.736-.056a7.47 7.47 0 013.246-1.944c-.944 1.774-2.362 2.946-4.01 3.566-1.028-.554-1.584-1.433-1.584-2.47 0-.577.19-1.138.516-1.647a4.04 4.04 0 00-1.444-1.218c-.594 1.065-.972 2.282-.972 3.583 0 .697.228 1.365.603 1.997-1.374-.394-2.326-1.275-2.764-2.294.995 2.21 3.362 3.68 5.814 3.68a11.3 11.3 0 002.612-.322c-1.778 1.272-4.021 2.019-6.424 2.019-.422 0-.838-.032-1.248-.088 1.794 1.48 4.043 2.348 6.467 2.348a11.7 11.7 0 002.25-.187c-1.427 1.16-3.256 1.848-5.208 1.848-.489 0-.974-.04-1.454-.116 1.965 1.56 4.531 2.47 7.27 2.47a11.9 11.9 0 002.26-.19c-1.428 1.16-3.258 1.85-5.212 1.85-.49 0-.976-.04-1.457-.116 1.968 1.562 4.537 2.473 7.278 2.473 2.301 0 4.44-.76 6.178-2.08-.588 1.854-1.855 3.372-3.751 3.372-.248 0-.492-.02-.737-.056a7.48 7.48 0 013.248-1.946c-.945 1.775-2.364 2.948-4.013 3.568-1.03-.555-1.586-1.435-1.586-2.472 0-.578.19-1.139.517-1.649a4.05 4.05 0 00-1.446-1.22c-.595 1.066-.973 2.284-.973 3.585 0 .698.229 1.366.604 1.998-1.376-.395-2.328-1.277-2.766-2.296.997 2.212 3.366 3.682 5.819 3.682a11.3 11.3 0 002.614-.323c-1.78 1.273-4.024 2.02-6.428 2.02-.423 0-.84-.032-1.25-.089 1.796 1.481 4.046 2.349 6.471 2.349a11.7 11.7 0 002.252-.188c-1.428 1.161-3.26 1.849-5.213 1.849-.49 0-.976-.04-1.457-.116 1.968 1.562 4.537 2.473 7.278 2.473 2.301 0 4.44-.76 6.178-2.08-.588 1.854-1.855 3.372-3.751 3.372-.248 0-.492-.02-.737-.056a7.48 7.48 0 013.248-1.946c-.945 1.775-2.364 2.948-4.013 3.568-1.03-.555-1.586-1.435-1.586-2.472 0-.578.19-1.139.517-1.649a4.05 4.05 0 00-1.446-1.22c-.595 1.066-.973 2.284-.973 3.585 0 .698.229 1.366.604 1.998-1.376-.395-2.328-1.277-2.766-2.296.997 2.212 3.366 3.682 5.819 3.682a11.3 11.3 0 002.614-.323c-1.78 1.273-4.024 2.02-6.428 2.02-.423 0-.84-.032-1.25-.089 1.796 1.481 4.046 2.349 6.471 2.349a11.7 11.7 0 002.252-.188c-1.428 1.161-3.26 1.849-5.213 1.849-.49 0-.976-.04-1.457-.116 1.968 1.562 4.537 2.473 7.278 2.473 2.301 0 4.44-.76 6.178-2.08-.588 1.854-1.855 3.372-3.751 3.372-.248 0-.492-.02-.737-.056a7.48 7.48 0 013.248-1.946c-.945 1.775-2.364 2.948-4.013 3.568-1.03-.555-1.586-1.435-1.586-2.472z"/></svg>
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Shop</h4>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li><a href="/shop" className="hover:text-accent transition-colors">All Products</a></li>
                <li><a href="/shop?newArrival=true" className="hover:text-accent transition-colors">New Arrivals</a></li>
                <li><a href="#coming-soon" className="hover:text-accent transition-colors">Coming Soon</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li><a href="/about" className="hover:text-accent transition-colors">About Us</a></li>
                <li><a href="/contact" className="hover:text-accent transition-colors">Contact</a></li>
                <li><a href="/faq" className="hover:text-accent transition-colors">FAQs</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Policies</h4>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li><a href="/privacy-policy" className="hover:text-accent transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" className="hover:text-accent transition-colors">Terms & Conditions</a></li>
                <li><a href="/shipping-policy" className="hover:text-accent transition-colors">Shipping Policy</a></li>
                <li><a href="/return-policy" className="hover:text-accent transition-colors">Return & Refund</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-neutral-400">
            <p>© {new Date().getFullYear()} TredyBuy. All rights reserved.</p>
            <p className="text-neutral-500">Curated trendy products for Pakistan</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
