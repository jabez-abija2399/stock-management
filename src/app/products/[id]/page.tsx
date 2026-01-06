import { prisma } from "@/lib/db"
import { notFound } from "next/navigation"
import ProductDetailClient from "./ProductDetailClient"

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const product = await prisma.product.findUnique({
        where: { id },
        include: {
            Category: true,
            Warehouse: true,
            Stock: true,
            StockTransaction: {
                orderBy: { date: 'desc' },
                include: {
                    User: {
                        select: { name: true }
                    }
                },
                take: 50 // Last 50 transactions for performance
            }
        }
    })

    if (!product) {
        notFound()
    }

    // Serialize Decimal/Date fields for Client Component
    const serializedProduct = JSON.parse(JSON.stringify(product))

    return (
        <div className="container mx-auto py-6">
            <ProductDetailClient product={serializedProduct} />
        </div>
    )
}
