export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-display font-bold text-primary mb-6">About TredyBuy</h1>
        <div className="prose max-w-none text-neutral-700 space-y-4">
          <p className="text-lg">
            TredyBuy is a curated online store bringing you trendy products that you'll actually want to buy.
            We don't sell everything—we focus on discovering and offering carefully selected items that
            are exciting, useful, and worth buying.
          </p>
          <p>
            Our team carefully reviews every product before it reaches your cart, and we're passionate about
            helping customers discover new styles, gadgets, and essentials that fit their lifestyle.
          </p>
          <h2 className="text-2xl font-display font-bold text-primary mt-8 mb-3">Our Mission</h2>
          <p>
            To be your go-to destination for trendy product discovery, making shopping simpler and more enjoyable.
          </p>
          <h2 className="text-2xl font-display font-bold text-primary mt-8 mb-3">Why Choose TredyBuy</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Carefully selected products with quality and relevance</li>
            <li>Frequent new arrivals and upcoming launches</li>
            <li>Convenient shopping and fast delivery across Pakistan</li>
            <li>Dedicated customer support</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
