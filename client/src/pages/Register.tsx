import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Button } from '../components/ui/Button'
import { ShoppingBag } from 'lucide-react'

export default function Register() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.post('/auth/register', form)
      login(data.token, data.user)
      navigate('/')
    } catch (err: any) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center py-12">
      <div className="bg-white p-8 rounded-2xl shadow-card w-full max-w-md border border-neutral-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold text-primary">Create Account</h1>
          <p className="text-neutral-500 text-sm mt-1">Join TredyBuy for exclusive access</p>
        </div>
        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First Name" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required />
            <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last Name" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required />
          </div>
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password (min 8 characters)" className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required minLength={8} />
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone Number" className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </Button>
        </form>
        <div className="text-center text-sm text-neutral-500 mt-6">
          Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Login</Link>
        </div>
      </div>
    </div>
  )
}
