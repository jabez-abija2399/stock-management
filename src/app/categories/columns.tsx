"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Category } from "@/generated/prisma"

export const columns: ColumnDef<Category>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
] 