"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Supplier } from "@/generated/prisma"

export const columns: ColumnDef<Supplier>[] = [
 
  {
    accessorKey: "id",
    header: "Supplier ID",
  },
  {
    accessorKey: "name",
    header: "Supplier Name",
  },
  {
    accessorKey: "email",
    header: "Supplier Email",
  },
  {
    accessorKey: "phone",
    header: "Supplier Phone",
  },
  {
    accessorKey: "address",
    header: "Supplier Address",
  },
  // {
  //   accessorKey: "createdAt",
  //   header: "Supplier Created At",
  // },
  // {
  //   accessorKey: "updatedAt",
  //   header: "Supplier Updated At",
  // },
]