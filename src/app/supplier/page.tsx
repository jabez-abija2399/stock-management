/**
 * Suppliers Page (Server Component)
 * 
 * Performance Optimizations:
 * 1. Revalidate cache every 60 seconds (not on every visit)
 * 2. Parallel data fetching (all queries run at once)
 * 3. Loading state handled by loading.tsx
 * 
 * How caching works:
 * - First visit: Fetches from database (slow)
 * - Next 60 seconds: Serves from cache (fast!)
 * - After 60 seconds: Fetches fresh data
 */

import { prisma } from "@/lib/db"
import SuppliersClient from "./suppliers-client"

// Tell Next.js to cache this page for 60 seconds
// This means: Don't hit database on every visit
export const revalidate = 60; // seconds

export default async function SuppliersPage() {
  // Fetch all data in parallel (faster than sequential)
  // Promise.all runs all queries at the same time
  const [suppliers] = await Promise.all([
    prisma.supplier.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  return (
    <SuppliersClient
      suppliers={suppliers}
    />
  );
}
