export default function ReturnPolicy() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-display font-bold text-primary mb-6">Return & Refund Policy</h1>
        <div className="prose max-w-none text-neutral-700 space-y-4">
          <h2 className="text-2xl font-display font-bold text-primary mt-6 mb-3">Returns</h2>
          <p>Items can be returned within 7 days of delivery if unused and in original packaging. Contact us to initiate a return.</p>
          <h2 className="text-2xl font-display font-bold text-primary mt-6 mb-3">Refunds</h2>
          <p>Refunds are processed after the return is received and approved. Refunds are issued to the original payment method.</p>
          <h2 className="text-2xl font-display font-bold text-primary mt-6 mb-3">Exclusions</h2>
          <p>Custom or personalized items may not be eligible for returns unless defective.</p>
        </div>
      </div>
    </div>
  )
}
