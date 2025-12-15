"use client"

import { ColumnDef } from "@tanstack/react-table"
import { StockTransaction, Product } from "@/generated/prisma"

interface SerializedStockLevel extends Omit<StockTransaction, 'unitCost' | 'totalCost' | 'unitPrice' | 'totalValue'> {
  Product: Product;
  // Override Decimal fields with serialized number types
  unitCost: number | null;
  totalCost: number | null;
  unitPrice: number | null;
  totalValue: number | null;
}

export const columns: ColumnDef<SerializedStockLevel>[] = [
  {
    accessorKey: "Product.name",
    header: "Name",
  },
  {
    accessorKey: "Product.sku",
    header: "SKU",
  },
  {
    accessorKey: "Product.stock",
    header: "Stock",
  },
] 