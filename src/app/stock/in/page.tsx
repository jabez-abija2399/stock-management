/**
 * Stock In Page (Server Component)
 * 
 * Performance Optimizations:
 * 1. Cache data for 30 seconds (stock data changes frequently)
 * 2. Parallel data fetching
 * 3. Loading state via loading.tsx
 */

import { prisma } from "@/lib/db";
import StockForm from "../StockForm";

// Cache for 30 seconds (shorter than products because stock changes more often)
export const revalidate = 30;

export default async function StockInPage() {
    try {
        // Fetch all data in parallel (faster!)
        const [products, suppliers, purchasers] = await Promise.all([
            prisma.product.findMany({
                orderBy: { name: 'asc' },
            }),
            prisma.supplier.findMany({
                orderBy: { name: 'asc' },
            }),
            prisma.purchaser.findMany({
                orderBy: { name: 'asc' },
            }),
        ]);


        const serializedProducts = products.map(p => ({
            ...p,
            costPrice: p.costPrice.toNumber(),
            sellPrice: p.sellPrice.toNumber(),
        }));

        return (
            <StockForm
                type="in"
                products={serializedProducts}
                suppliers={suppliers}
                purchasers={purchasers}
            />
        );
    } catch (error) {
        console.error("Error loading Stock In page:", error);

        // Show user-friendly error UI
        return (
            <div className="p-4 text-red-600">
                Failed to load data for Stock In. Please try refreshing the page.
            </div>
        );
    }
}
