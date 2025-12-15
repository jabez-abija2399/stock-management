import { prisma } from "@/lib/db"
import AdjustmentClient from "./adjustment-client"

export const revalidate = 0; // Always fresh for adjustments to ensure accuracy

export default async function AdjustmentPage() {
    const stocks = await prisma.stock.findMany({
        include: {
            Product: true,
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

    return (
        <AdjustmentClient data={stocks} warehouses={warehouseOptions} />
    );
}
