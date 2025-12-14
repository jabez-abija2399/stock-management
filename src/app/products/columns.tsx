"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Product } from "@/generated/prisma"

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "sku",
    header: "SKU",
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "categoryId",
    header: "Category",
  },
  {
    accessorKey: "warehouseId",
    header: "Warehouse",
  },
]