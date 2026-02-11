"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Product, Category, Warehouse, Stock } from "@/generated/prisma"
import Link from "next/link"
import Image from "next/image"

import { Checkbox } from "@/components/ui/checkbox"

// Define the product type with relations (serialized for client)
export interface SerializedProduct extends Omit<Product, 'costPrice' | 'sellPrice'> {
  costPrice: number;
  sellPrice: number;
  Category: Category;
  Warehouse: Warehouse;
  Stock: Stock[];
}

export const columns: ColumnDef<SerializedProduct>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) => (
      <div className="h-10 w-10 rounded-md overflow-hidden bg-muted border flex items-center justify-center relative">
        {row.original.image ? (
          <Image src={row.original.image} alt={row.original.name} fill className="object-cover" />
        ) : (
          <span className="text-xs text-muted-foreground font-bold">{row.original.name[0]?.toUpperCase()}</span>
        )}
      </div>
    )
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <Link href={`/products/${row.original.id}`} className="font-medium text-primary hover:underline">
        {row.original.name}
      </Link>
    )
  },
  {
    accessorKey: "sku",
    header: "SKU",
  },
  {
    accessorKey: "Category.name",
    header: "Category",
    cell: ({ row }) => row.original.Category.name,
  },
  {
    accessorKey: "Warehouse.name",
    header: "Warehouse",
    cell: ({ row }) => row.original.Warehouse.name,
  },
  {
    id: "stock",
    header: "Stock Level",
    cell: ({ row }) => {
      // Get stock for this product's warehouse
      const stock = row.original.Stock.find(
        s => s.warehouseId === row.original.warehouseId
      );
      const quantity = stock?.quantity ?? 0;

      return (
        <span className="font-medium">
          {quantity}
        </span>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const stock = row.original.Stock.find(
        s => s.warehouseId === row.original.warehouseId
      );
      const quantity = stock?.quantity ?? 0;
      const minLevel = stock?.minLevel ?? 10;

      // Determine status color
      let statusColor = "bg-green-100 text-green-800";
      let statusText = "Good";

      if (quantity === 0) {
        statusColor = "bg-red-100 text-red-800";
        statusText = "Out of Stock";
      } else if (quantity <= minLevel) {
        statusColor = "bg-yellow-100 text-yellow-800";
        statusText = "Low Stock";
      }

      return (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor}`}>
          {statusText}
        </span>
      );
    },
  },
]