import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface WishContextType {
  items: string[]
  toggle: (productId: string) => void
  has: (productId: string) => boolean
  loading: boolean
}

const WishContext = createContext<WishContextType | null>(null)
const STORAGE_KEY = 'tredybuy_wishlist'

export function WishProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<string[]>([])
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

  const toggle = (productId: string) => {
    setItems(prev => prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId])
  }

  const has = (productId: string) => items.includes(productId)

  return (
    <WishContext.Provider value={{ items, toggle, has, loading }}>
      {children}
    </WishContext.Provider>
  )
}

export const useWish = () => {
  const ctx = useContext(WishContext)
  if (!ctx) throw new Error('useWish must be used within WishProvider')
  return ctx
}
