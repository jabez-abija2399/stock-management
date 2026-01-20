# Vercel Deployment Guide

## Environment Variables Required

Add these to your Vercel project settings:

### Database
```
DATABASE_URL=postgresql://postgres.awocdgekzwlbtdwnficu:kFPCTRK2ta0qzqFx@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.awocdgekzwlbtdwnficu:kFPCTRK2ta0qzqFx@aws-1-eu-central-1.pooler.supabase.com:5432/postgres
```

### NextAuth
```
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your-secret-key-here-change-this-in-production
```

### Supabase (if using image uploads)
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Deployment Steps

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables above
4. Deploy!

## Important Notes

- The app uses **dynamic rendering** for database-heavy pages
- Build may take 3-5 minutes due to database queries
- First deployment might timeout - just redeploy if it fails
- Middleware is enabled for route protection
