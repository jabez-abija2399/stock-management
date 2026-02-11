import { prisma } from "@/lib/db"
import AdjustmentClient from "./adjustment-client"

export const revalidate = 0; // Always fresh for adjustments to ensure accuracy

export default async function AdjustmentPage() {
    const stocks = await prisma.stock.findMany({
        include: {
            Product: {
                include: {
                    Category: true,
                    Warehouse: true,
                    Stock: true,
                }
            },
            Warehouse: true,
        },
        orderBy: {
            Product: {
                name: 'asc'
            }
        }
    });

    const warehouses = await prisma.warehouse.findMany({
        select: { id: true, name: true },
        orderBy: { name: 'asc' }
    });

    const warehouseOptions = warehouses.map(w => ({
        label: w.name,
        value: w.id
    }));

    const serializedStocks = stocks.map(stock => ({
        ...stock,
        Product: {
            ...stock.Product,
            costPrice: stock.Product.costPrice.toNumber(),
            sellPrice: stock.Product.sellPrice.toNumber(),
        }
    }));

    return (
        <AdjustmentClient data={serializedStocks} warehouses={warehouseOptions} />
    );
}
