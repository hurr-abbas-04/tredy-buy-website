import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Roles
  await prisma.role.createMany({
    data: [
      { name: 'Super Admin', description: 'Full system access', level: 4 },
      { name: 'Admin', description: 'Administrative access', level: 3 },
      { name: 'Order Manager', description: 'Order management access', level: 2 },
      { name: 'Product Manager', description: 'Product management access', level: 1 },
    ],
    skipDuplicates: true,
  })

  // Admin user
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@12345', 12)
  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@tredybuy.pk' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@tredybuy.pk',
      passwordHash: adminPassword,
      firstName: 'TredyBuy',
      lastName: 'Admin',
      role: 'ADMIN',
      isEmailVerified: true,
    },
  })

  // Categories - curated trendy products only
  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Tech Gadgets', slug: 'tech-gadgets', description: 'Latest tech discoveries', sortOrder: 1 } }),
    prisma.category.create({ data: { name: 'Home & Living', slug: 'home-living', description: 'Trendy home essentials', sortOrder: 2 } }),
    prisma.category.create({ data: { name: 'Fashion Accessories', slug: 'fashion-accessories', description: 'Curated style picks', sortOrder: 3 } }),
    prisma.category.create({ data: { name: 'Health & Wellness', slug: 'health-wellness', description: 'Wellness discoveries', sortOrder: 4 } }),
    prisma.category.create({ data: { name: 'Gaming & Entertainment', slug: 'gaming-entertainment', description: 'Trendy gaming gear', sortOrder: 5 } }),
  ])

  // Sample products - curated, not marketplace
  const products = [
    {
      name: 'Smart LED Desk Lamp',
      slug: 'smart-led-desk-lamp',
      description: 'Premium smart LED desk lamp with adjustable brightness and color temperature. Perfect for study and work.',
      shortDescription: 'Smart LED desk lamp with adjustable brightness',
      sku: 'TB-SLD-001',
      status: 'PUBLISHED' as const,
      price: 4500,
      comparePrice: 5999,
      categoryId: categories[0].id,
      stockQuantity: 50,
      isFeatured: true,
      isTrending: true,
      isNewArrival: false,
      images: [{ url: 'https://images.unsplash.com/photo-1507433367832-68be0ae55a1a?w=800&q=80', isPrimary: true, alt: 'Smart LED Desk Lamp' }],
      variants: [{ name: 'Color', value: 'Black', stockQuantity: 25 }, { name: 'Color', value: 'White', stockQuantity: 25 }],
    },
    {
      name: 'Portable Bluetooth Speaker',
      slug: 'portable-bluetooth-speaker',
      description: 'Compact wireless speaker with rich bass and 12-hour battery life. Take your music anywhere.',
      shortDescription: 'Compact wireless speaker with 12-hour battery',
      sku: 'TB-PBS-002',
      status: 'PUBLISHED' as const,
      price: 3200,
      comparePrice: 4200,
      categoryId: categories[0].id,
      stockQuantity: 40,
      isFeatured: true,
      isTrending: true,
      images: [{ url: 'https://images.unsplash.com/photo-1608044165922-3408a3969c6b?w=800&q=80', isPrimary: true, alt: 'Portable Bluetooth Speaker' }],
      variants: [{ name: 'Color', value: 'Blue', stockQuantity: 20 }, { name: 'Color', value: 'Red', stockQuantity: 20 }],
    },
    {
      name: 'Ergonomic Memory Foam Pillow',
      slug: 'ergonomic-memory-foam-pillow',
      description: 'Orthopedic memory foam pillow for better sleep and neck support. Premium quality.',
      shortDescription: 'Orthopedic memory foam pillow for better sleep',
      sku: 'TB-EMFP-003',
      status: 'PUBLISHED' as const,
      price: 2800,
      comparePrice: 3800,
      categoryId: categories[1].id,
      stockQuantity: 60,
      isTrending: true,
      images: [{ url: 'https://images.unsplash.com/photo-1585277781577-a29b9d387595?w=800&q=80', isPrimary: true, alt: 'Memory Foam Pillow' }],
      variants: [{ name: 'Size', value: 'Standard', stockQuantity: 30 }, { name: 'Size', value: 'Queen', stockQuantity: 30 }],
    },
    {
      name: 'Wireless Charging Stand',
      slug: 'wireless-charging-stand',
      description: 'Fast wireless charging stand for iPhone and Android. Sleek minimalist design.',
      shortDescription: 'Fast wireless charging stand',
      sku: 'TB-WCS-004',
      status: 'PUBLISHED' as const,
      price: 2200,
      comparePrice: 3000,
      categoryId: categories[0].id,
      stockQuantity: 45,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1586596899270-93e949c2b49d?w=800&q=80', isPrimary: true, alt: 'Wireless Charging Stand' }],
      variants: [{ name: 'Color', value: 'Black', stockQuantity: 25 }, { name: 'Color', value: 'White', stockQuantity: 20 }],
    },
    {
      name: 'Smart Watch Fitness Tracker',
      slug: 'smart-watch-fitness-tracker',
      description: 'Track your health and fitness with this smart watch. Heart rate, sleep, and activity monitoring.',
      shortDescription: 'Smart watch with health and fitness tracking',
      sku: 'TB-SWFT-005',
      status: 'PUBLISHED' as const,
      price: 6500,
      comparePrice: 8500,
      categoryId: categories[3].id,
      stockQuantity: 35,
      isFeatured: true,
      isTrending: true,
      images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', isPrimary: true, alt: 'Smart Watch Fitness Tracker' }],
      variants: [{ name: 'Color', value: 'Black', stockQuantity: 20 }, { name: 'Color', value: 'Silver', stockQuantity: 15 }],
    },
    {
      name: 'Leather Travel Wallet',
      slug: 'leather-travel-wallet',
      description: 'Premium leather travel wallet with RFID protection. Stylish and functional.',
      shortDescription: 'Premium leather travel wallet with RFID protection',
      sku: 'TB-LTW-006',
      status: 'PUBLISHED' as const,
      price: 1800,
      comparePrice: 2500,
      categoryId: categories[2].id,
      stockQuantity: 55,
      images: [{ url: 'https://images.unsplash.com/photo-1627123424574-724758604890?w=800&q=80', isPrimary: true, alt: 'Leather Travel Wallet' }],
      variants: [{ name: 'Color', value: 'Brown', stockQuantity: 30 }, { name: 'Color', value: 'Black', stockQuantity: 25 }],
    },
  ]

  for (const p of products) {
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        shortDescription: p.shortDescription,
        sku: p.sku,
        status: p.status,
        price: p.price,
        comparePrice: p.comparePrice,
        categoryId: p.categoryId,
        stockQuantity: p.stockQuantity,
        isFeatured: p.isFeatured,
        isTrending: p.isTrending,
        isNewArrival: p.isNewArrival,
        images: { create: p.images },
        variants: { create: p.variants },
      },
    })
  }

  // Coming soon products
  await prisma.comingSoonProduct.createMany({
    data: [
      {
        name: 'Smart Home Security Camera',
        slug: 'smart-home-security-camera',
        description: 'WiFi security camera with night vision and motion detection. Coming soon.',
        teaserImage: 'https://images.unsplash.com/photo-1557581917-b880aed3a98c?w=800&q=80',
        launchDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        isVisibleHomepage: true,
        isPublished: false,
        price: 5500,
        sortOrder: 1,
      },
      {
        name: 'Wireless Earbuds Pro',
        slug: 'wireless-earbuds-pro',
        description: 'Noise-cancelling wireless earbuds with premium sound. Launching soon.',
        teaserImage: 'https://images.unsplash.com/photo-1590658268038-0bf522f947c0?w=800&q=80',
        launchDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        isVisibleHomepage: true,
        isPublished: false,
        price: 4200,
        sortOrder: 2,
      },
    ],
  })

  // Store settings
  await prisma.storeSetting.createMany({
    data: [
      { key: 'storeName', value: 'TredyBuy', description: 'Store name' },
      { key: 'storeTagline', value: 'Discover What\'s Trending', description: 'Store tagline' },
      { key: 'currency', value: 'PKR', description: 'Store currency' },
      { key: 'shippingFee', value: '250', description: 'Standard shipping fee' },
      { key: 'taxRate', value: '0', description: 'Tax rate percentage' },
    ],
    skipDuplicates: true,
  })

  // Banners
  await prisma.banner.createMany({
    data: [
      {
        title: 'Discover What\'s Trending',
        subtitle: 'Explore exciting finds, discover products you\'ll love, and stay ahead with TredyBuy.',
        image: 'https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?w=1200&q=80',
        ctaText: 'Explore Products',
        ctaLink: '/shop',
        position: 'hero',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'New Arrivals This Week',
        subtitle: 'Fresh trendy discoveries just landed.',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80',
        ctaText: 'Shop New Arrivals',
        ctaLink: '/shop?newArrival=true',
        position: 'promo',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Free Delivery on Orders Above PKR 3000',
        subtitle: 'Limited time offer across Pakistan.',
        image: 'https://images.unsplash.com/photo-1556740734-95e9d56e3131?w=1200&q=80',
        ctaText: 'Start Shopping',
        ctaLink: '/shop',
        position: 'announcement',
        sortOrder: 1,
        isActive: true,
      },
    ],
  })

  console.log('✅ Database seeded successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
