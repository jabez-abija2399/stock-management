/**
 * Stock Out Page (Server Component)
 * 
 * Performance Optimizations:
 * 1. Cache data for 30 seconds
 * 2. Parallel data fetching
 * 3. Loading state via loading.tsx
 */

import { prisma } from "@/lib/db";
import StockForm from "../StockForm";

// Cache for 30 seconds
export const revalidate = 30;

export default async function StockOutPage() {
    try {
        // Fetch all data in parallel
        const [products, customers] = await Promise.all([
            prisma.product.findMany({
                orderBy: { name: 'asc' },
                // Optionally filter to only products with quantity > 0
                // where: { quantity: { gt: 0 } },
            }),
            prisma.customer.findMany({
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
                type="out"
                products={serializedProducts}
                customers={customers}
            />
        );
    } catch (error) {
        console.error("Error loading Stock Out page:", error);

        return (
            <div className="p-4 text-red-600">
                Failed to load data for Stock Out. Please try refreshing the page.
            </div>
        );
    }
}
