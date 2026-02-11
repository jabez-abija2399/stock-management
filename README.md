# Stock Management System

A comprehensive inventory management system built with Next.js 15, Prisma, and PostgreSQL.

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Generate Prisma client
npx prisma generate

# Run development server
npm run dev
```

Visit `http://localhost:3000`

**Default Login:**
- Email: `demo@demo.com`
- Password: `password123`

## 📦 Features

- ✅ **Dashboard** - Real-time inventory statistics and charts
- ✅ **Product Management** - Add, edit, delete products with images
- ✅ **Stock Tracking** - Record stock in/out transactions
- ✅ **Multi-Warehouse** - Support for multiple warehouse locations
- ✅ **Low Stock Alerts** - Automatic notifications for low inventory
- ✅ **Reports** - Financial and inventory reports with charts
- ✅ **User Management** - Role-based access control (SUPER_ADMIN, ADMIN, STAFF, VIEWER)
- ✅ **Audit Logs** - Complete transaction history
- ✅ **Barcode Support** - Generate and scan product barcodes
- ✅ **Bulk Import** - Import products via CSV

## 🛠 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Database:** PostgreSQL (via Supabase)
- **ORM:** Prisma
- **Authentication:** NextAuth.js
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI + shadcn/ui
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod
- **Image Storage:** Supabase Storage

## 📚 Documentation

- [Deployment Guide](./DEPLOYMENT.md) - Deploy to Vercel
- [Database Schema](./prisma/schema.prisma) - Prisma schema
- [API Routes](./src/app/api/) - API documentation

## 🔐 Environment Variables

Required environment variables:

```bash
# Database
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Supabase (for images)
NEXT_PUBLIC_SUPABASE_URL="https://..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
```

## 🚢 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed Vercel deployment instructions.

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.
