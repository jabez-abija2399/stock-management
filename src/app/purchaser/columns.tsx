"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Purchaser } from "@/generated/prisma"

export const columns: ColumnDef<Purchaser>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "phone",
    header: "Phone",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "department",
    header: "Department",
  },
] 