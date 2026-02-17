import { prisma } from "@/lib/db"
import StockTransactionForm from "./StockTransactionForm"

// export const dynamic = 'force-dynamic'
export const revalidate = 60

const AddStockTransactionPage = async () => {
    const [products, suppliers, customers, purchasers] = await Promise.all([
        prisma.product.findMany({
            orderBy: { name: 'asc' }
        }),
        prisma.supplier.findMany({
            orderBy: { name: 'asc' }
        }),
        prisma.customer.findMany({
            orderBy: { name: 'asc' }
        }),
        prisma.purchaser.findMany({
            orderBy: { name: 'asc' }
        }),
    ])

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-3xl font-bold">Add Stock Transaction</h1>
                <p className="text-muted-foreground mt-2">
                    Record incoming or outgoing stock movements
                </p>
            </div>
            <StockTransactionForm
                products={products}
                suppliers={suppliers}
                customers={customers}
                purchasers={purchasers}
            />
        </div>
    )
}

export default AddStockTransactionPage