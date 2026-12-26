import { useState } from 'react'
import { api } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Mail, Phone, MapPin, Clock } from 'lucide-react'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/contact', form)
      setStatus('success')
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch {
      setStatus('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-display font-bold text-primary mb-2">Contact Us</h1>
          <p className="text-neutral-600">Have a question? We're here to help.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-soft">
            <h2 className="text-xl font-semibold text-primary mb-6">Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input name="name" value={form.name} onChange={handleChange} placeholder="Your Name" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required />
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Your Email" className="px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required />
              </div>
              <input name="subject" value={form.subject} onChange={handleChange} placeholder="Subject" className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required />
              <textarea name="message" value={form.message} onChange={handleChange} placeholder="How can we help?" rows={5} className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary" required />
              {status === 'success' && <div className="bg-green-50 text-green-600 px-4 py-3 rounded-lg text-sm">Message sent! We'll get back to you soon.</div>}
              {status === 'error' && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">Failed to send. Please try again.</div>}
              <Button type="submit" disabled={loading}>{loading ? 'Sending...' : 'Send Message'}</Button>
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-soft">
              <h2 className="text-lg font-semibold text-primary mb-4">Contact Information</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary" />
                  <span>info@tredybuy.pk</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary" />
                  <span>+92 300 1234567</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span>Islamabad, Pakistan</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-primary" />
                  <span>Mon-Fri: 9am-6pm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
