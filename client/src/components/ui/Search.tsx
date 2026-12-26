import { Search as SearchIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

export function Search() {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/shop?search=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <div className="relative hidden md:block">
      <form onSubmit={handleSubmit} className="flex items-center bg-neutral-100 rounded-xl px-4 py-2 focus-within:ring-2 focus-within:ring-primary transition-all">
        <SearchIcon className="h-4 w-4 text-neutral-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search products..."
          className="bg-transparent border-none outline-none w-full text-sm text-neutral-700 placeholder-neutral-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              navigate(location.pathname)
            }}
            className="text-neutral-400 hover:text-neutral-600"
          >
            ×
          </button>
        )}
        <button type="submit" className="bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-neutral-800 transition-colors ml-2 hidden md:block">
          Search
        </button>
      </form>
      {focused && query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-neutral-200 rounded-xl shadow-card z-10">
          <div className="px-4 py-2 text-sm text-neutral-600 border-b border-neutral-100">Search suggestions</div>
          <Link to={`/shop?search=${encodeURIComponent(query)}`} className="block px-4 py-2 hover:bg-neutral-50">
            View results for "{query}"
          </Link>
        </div>
      )}
    </div>
  )
}
