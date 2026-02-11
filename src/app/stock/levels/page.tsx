import { prisma } from "@/lib/db"
import StockClient from "./level-client"

// Refresh data every 60 seconds
export const revalidate = 60;

export default async function StockLevelsPage() {
  // Fetch all stock records with related Product and Warehouse details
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
      quantity: 'asc', // Show lowest stock first
    }
  });

  // Get unique warehouses for the filter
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
      Category: stock.Product.Category,
      Warehouse: stock.Product.Warehouse,
      Stock: stock.Product.Stock,
    }
  }));

  return (
    <div className="p-6">
      <StockClient data={serializedStocks} warehouses={warehouseOptions} />
    </div>
  );
}