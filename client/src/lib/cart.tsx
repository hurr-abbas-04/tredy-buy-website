import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface CartItem {
  id: string
  productId: string
  variantId?: string | null
  quantity: number
  product: {
    id: string
    name: string
    slug: string
    price: number
    comparePrice?: number | null
    images: Array<{ url: string }>
  }
}

interface CartContextType {
  items: CartItem[]
  add: (item: Omit<CartItem, 'id'>) => void
  remove: (id: string) => void
  update: (id: string, quantity: number) => void
  clear: () => void
  subtotal: number
  itemCount: number
  loading: boolean
}

const CartContext = createContext<CartContextType | null>(null)
const STORAGE_KEY = 'tredybuy_cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const add = (item: Omit<CartItem, 'id'>) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === item.productId && (i.variantId || null) === (item.variantId || null))
      if (existing) {
        return prev.map(i => i.id === existing.id ? { ...i, quantity: i.quantity + item.quantity } : i)
      }
      return [...prev, { ...item, id: `${item.productId}-${item.variantId || 'default'}-${Date.now()}` }]
    })
  }

  const remove = (id: string) => setItems(prev => prev.filter(i => i.id !== id))

  const update = (id: string, quantity: number) => {
    if (quantity < 1) return remove(id)
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i))
  }

  const clear = () => setItems([])

  const subtotal = items.reduce((sum, i) => sum + (i.product.price || 0) * i.quantity, 0)
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, add, remove, update, clear, subtotal, itemCount, loading }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
