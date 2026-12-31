# TredyBuy

TredyBuy — a curated, trendy-products e-commerce platform for Pakistan. Discover carefully selected products you'll love, stay ahead with new arrivals, and explore upcoming launches.

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, React Router, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, REST API
- **Database:** PostgreSQL, Prisma ORM
- **Auth:** JWT, bcrypt, role-based authorization (Super Admin, Admin, Order Manager, Product Manager)
- **Storage:** Cloudinary (optional) / local uploads
- **Email:** SMTP / nodemailer (dev mode logs tokens)
- **Payments:** Cash on Delivery, Bank Transfer (architecture ready for Pakistani gateways)

## Brand

- Deep Purple: `#2E1065`
- Vibrant Pink-Red: `#E01C48`
- White: `#FFFFFF`

## Project Structure

```
tredy-buy-website/
├── server/              # Express + TypeScript backend
│   ├── prisma/schema.prisma   # DB schema & migrations
│   ├── prisma/seed.ts         # Seed data
│   ├── src/
│   │   ├── index.ts           # App entry & routes
│   │   ├── db.ts              # Prisma client
│   │   ├── middleware/        # auth, error handling
│   │   ├── routes/            # API routes
│   │   ├── controllers/
│   │   ├── services/
│   │   └── utils/
│   └── .env.example
├── client/              # React + Vite frontend
│   ├── src/
│   │   ├── App.tsx            # Routes
│   │   ├── lib/               # api, auth, cart, wishlist, utils
│   │   ├── components/        # reusable UI, layout, store, admin
│   │   ├── pages/             # page components
│   │   └── styles/
│   └── .env.example
├── .gitignore
└── package.json
```

## Getting Started

### Prerequisites

- Node.js >= 20
- PostgreSQL database (managed or local)

### Install

```bash
# root workspace
npm install

# install workspace deps
npm run install:all
```

### Configure

Copy `.env.example` to `.env` in both `server/` and `client/` and fill in values:

```bash
cp server/.env.example server/.env
cp .env.example .env
```

Edit `server/.env`:
- `DATABASE_URL` — your PostgreSQL connection string
- `JWT_SECRET` — strong random secret
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — seed admin credentials
- `SMTP_HOST/PORT/User/Pass` — transactional email (optional; dev mode logs tokens)

### Database

```bash
cd server
npm run prisma:generate   # generate Prisma Client
npm run prisma:migrate    # run migrations
npm run prisma:seed       # seed development data
```

### Run

```bash
# root: runs client dev server + backend together
npm run dev

# or separately
cd server && npm run dev      # API on http://localhost:5000
cd client && npm run dev      # Vite on http://localhost:5173
```

### Build for production

```bash
npm run build
npm start                    # server on PORT (default 5000)
```

## Features

- Premium curated storefront with official TredyBuy logo and brand colors
- Announcement bar, hero, categories, trending, new arrivals, coming soon
- Product catalog with search, filters, sorting, pagination
- Product detail pages with galleries, variants, reviews
- Shopping cart (persisted), wishlist
- Checkout: Cash on Delivery, Bank Transfer
- Order confirmation & tracking (order number + phone/email)
- Customer auth: register, login, logout, forgot password, dashboard
- Admin dashboard: analytics, product & category management, coming soon, orders, customers, coupons, banners, settings
- Responsive mobile-first design

## Deployment

- Frontend: Vercel
- Backend: Render / Railway / Node host
- Database: Managed PostgreSQL
- Images: Cloudinary
- Email: transactional SMTP provider

Never commit real credentials. See `server/.env.example` and `.env.example`.

## License

MIT
