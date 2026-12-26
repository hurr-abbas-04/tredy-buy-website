export default function ShippingPolicy() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-display font-bold text-primary mb-6">Shipping Policy</h1>
        <div className="prose max-w-none text-neutral-700 space-y-4">
          <h2 className="text-2xl font-display font-bold text-primary mt-6 mb-3">Delivery</h2>
          <p>We deliver across Pakistan. Standard shipping typically takes 3-7 business days.</p>
          <h2 className="text-2xl font-display font-bold text-primary mt-6 mb-3">Shipping Rates</h2>
          <p>Flat shipping fee of PKR 250 for orders below PKR 3,000. Free delivery for orders above PKR 3,000.</p>
          <h2 className="text-2xl font-display font-bold text-primary mt-6 mb-3">Delivery Times</h2>
          <p>Delivery times may vary based on location and order volume. We'll keep you informed via email or SMS.</p>
        </div>
      </div>
    </div>
  )
}
