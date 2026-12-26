export default function FAQ() {
  const faqs = [
    { q: 'What is TredyBuy?', a: 'TredyBuy is a curated online store selling selected trendy products, not a general marketplace.' },
    { q: 'How do I place an order?', a: 'Browse products, add them to your cart, apply a coupon if available, and proceed to checkout.' },
    { q: 'Do you deliver across Pakistan?', a: 'Yes, we deliver across Pakistan. Free delivery on orders above PKR 3,000.' },
    { q: 'Can I return a product?', a: 'Yes, we offer a return policy within 7 days of delivery subject to conditions.' },
    { q: 'How do I track my order?', a: 'Use the Track Order page with your order number and phone number or email.' },
  ]

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-display font-bold text-primary mb-8">Frequently Asked Questions</h1>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-neutral-50 p-6 rounded-2xl border border-neutral-100">
              <h2 className="font-semibold text-primary mb-2">{faq.q}</h2>
              <p className="text-neutral-600">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
