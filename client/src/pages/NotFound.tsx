import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Home, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white">
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-6xl font-display font-bold text-primary mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-neutral-700 mb-2">Page Not Found</h2>
          <p className="text-neutral-500 mb-8">The page you're looking for doesn't exist.</p>
          <div className="flex gap-3 justify-center">
            <Button asChild>
              <Link to="/"><Home className="mr-2 h-4 w-4" /> Go Home</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/shop"><Search className="mr-2 h-4 w-4" /> Browse Shop</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
