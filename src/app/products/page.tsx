/**
 * Products Page (Server Component)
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
import ProductsClient from "./products-client"

// Tell Next.js to cache this page for 60 seconds
// This means: Don't hit database on every visit
// export const dynamic = 'force-dynamic';
export const revalidate = 60;

export default async function ProductsPage() {
  // Fetch all data in parallel (faster than sequential)
  // Promise.all runs all queries at the same time
  const [products, categories, warehouses] = await Promise.all([
    prisma.product.findMany({
      take: 50, // Limit for build performance
      orderBy: { name: 'asc' },
      // Include related data to avoid N+1 queries
      include: {
        Category: true,
        Warehouse: true,
        Stock: true,
      },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
    }),
    prisma.warehouse.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);


  const serializedProducts = products.map((p) => ({
    ...p,
    costPrice: p.costPrice.toNumber(),
    sellPrice: p.sellPrice.toNumber(),
  }));

  return (
    <ProductsClient
      products={serializedProducts}
      categories={categories}
      warehouses={warehouses}
    />
  );
}
