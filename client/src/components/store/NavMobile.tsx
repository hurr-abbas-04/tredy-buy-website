import { Menu, X, ShoppingCart, Heart, User } from 'lucide-react'
import { useAuth } from '../../lib/auth'

export function NavMobile({ navLinks, user, logout }: { navLinks: any[]; user: any; logout: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden p-2 text-neutral-700"
        aria-label="Toggle menu"
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>
      {open && (
        <div className="md:hidden bg-white border-t border-neutral-100 p-4 z-40">
          <div className="space-y-3">
            {navLinks.map((link) => (
              <a key={link.name} href={link.to} onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-lg">
                {link.name}
              </a>
            ))}
            <div className="pt-4 border-t border-neutral-100">
              <a href="/cart" className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-lg">
                <ShoppingCart className="h-5 w-5" /> Cart
              </a>
              <a href="/wishlist" className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-lg mt-2">
                <Heart className="h-5 w-5" /> Wishlist
              </a>
              {user ? (
                <div className="mt-4">
                  <span className="block text-sm text-neutral-600 mb-2">{user.firstName}</span>
                  <button onClick={logout} className="text-sm text-accent">Logout</button>
                </div>
              ) : (
                <div className="mt-4 flex gap-2">
                  <a href="/login" className="flex-1 bg-primary text-white text-center py-2 rounded-lg">Login</a>
                  <a href="/register" className="flex-1 border border-primary text-primary text-center py-2 rounded-lg">Join</a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
