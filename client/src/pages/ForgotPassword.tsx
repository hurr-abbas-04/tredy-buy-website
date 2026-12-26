import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Lock } from 'lucide-react'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
    } catch {
      // Always show success to prevent email enumeration
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center py-12">
        <div className="bg-neutral-50 p-8 rounded-2xl max-w-md text-center border border-neutral-100">
          <h1 className="text-2xl font-bold text-primary mb-2">Check your email</h1>
          <p className="text-neutral-600 mb-4">
            If an account exists for <strong>{email}</strong>, we've sent a password reset link.
          </p>
          <Button asChild variant="secondary" onClick={() => navigate('/login')}>Back to login</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center py-12">
      <div className="bg-neutral-50 p-8 rounded-2xl max-w-md w-full border border-neutral-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-4">
            <Lock className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary mb-2">Reset Password</h1>
          <p className="text-neutral-600">Enter your email to receive a reset link</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary"
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>
        <div className="text-center mt-6">
          <Link to="/login" className="text-accent hover:underline text-sm">Back to Login</Link>
        </div>
      </div>
    </div>
  )
}
