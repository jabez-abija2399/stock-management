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
import StockTransactionClient from "./transactions-client"

// Tell Next.js to cache this page for 60 seconds
// This means: Don't hit database on every visit
// export const dynamic = 'force-dynamic';
export const revalidate = 60;

export default async function TransactionsPage() {
  // Fetch all data in parallel (faster than sequential)
  // Promise.all runs all queries at the same time
  const transactions = await prisma.stockTransaction.findMany({
    take: 50, // Limit for build performance
    orderBy: { date: 'desc' },
    // Include related data to avoid N+1 queries
    include: {
      Product: true,
      Supplier: true,
      Customer: true,
      User: true,
    },
  });

  // Serialize Decimal fields to numbers for Client Component
  const serializedTransactions = transactions.map(t => ({
    ...t,
    unitCost: t.unitCost ? Number(t.unitCost) : null,
    totalCost: t.totalCost ? Number(t.totalCost) : null,
    unitPrice: t.unitPrice ? Number(t.unitPrice) : null,
    totalValue: t.totalValue ? Number(t.totalValue) : null,
    Product: {
      ...t.Product,
      costPrice: Number(t.Product.costPrice),
      sellPrice: Number(t.Product.sellPrice),
    }
  }));

  return (
    <StockTransactionClient
      transactions={serializedTransactions}
    />
  );
}
