"use client"

import { ColumnDef } from "@tanstack/react-table"
import { StockTransaction, Product, Supplier, Customer, User } from "@/generated/prisma"
import { format } from "date-fns"


export interface SerializedProduct extends Omit<Product, 'costPrice' | 'sellPrice'> {
  costPrice: number;
  sellPrice: number;
}

export interface SerializedStockTransaction extends Omit<StockTransaction, 'unitCost' | 'totalCost' | 'unitPrice' | 'totalValue'> {
  Product: SerializedProduct;
  Supplier: Supplier | null;
  Customer: Customer | null;
  User: User;
  // Override Decimal fields with serialized number types
  unitCost: number | null;
  totalCost: number | null;
  unitPrice: number | null;
  totalValue: number | null;
}

export const columns: ColumnDef<SerializedStockTransaction>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      return format(new Date(row.original.date), "MMM dd, yyyy HH:mm")
    }
  },
  {
    accessorKey: "Product.name",
    header: "Product",
    cell: ({ row }) => row.original.Product.name
  },
  // {
  //   accessorKey: "Product.sku",
  //   header: "SKU",
  //   cell: ({ row }) => row.original.Product.sku
  // },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      const type = row.original.type
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${type === "IN" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}>
          {type}
        </span>
      )
    }
  },
  {
    accessorKey: "quantity",
    header: "Quantity",
    cell: ({ row }) => {
      const type = row.original.type
      const quantity = row.original.quantity
      return (
        <span className={type === "IN" ? "text-green-600" : "text-red-600"}>
          {type === "IN" ? "+" : "-"}{quantity}
        </span>
      )
    }
  },
  {
    accessorKey: "totalCost",
    header: "Amount",
    cell: ({ row }) => {
      const totalCost = row.original.totalCost
      const totalValue = row.original.totalValue
      const amount = totalCost || totalValue

      if (!amount) return "-"

      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(Number(amount))
    }
  },
  {
    accessorKey: "Supplier",
    header: "Supplier/Customer",
    cell: ({ row }) => {
      const supplier = row.original.Supplier
      const customer = row.original.Customer
      return supplier?.name || customer?.name || "-"
    }
  },
  // {
  //   accessorKey: "User.name",
  //   header: "Processed By",
  //   cell: ({ row }) => row.original.User.name
  // },
  // {
  //   cell: ({ row }) => row.original.notes || "-"
  // },
  {
    id: "actions",
    cell: ({ row }) => <ActionCell transaction={row.original} />
  }
]

// --- Action Component to access Hooks ---
import { useCurrency } from "@/app/currency-provider"
import { printInvoice } from "@/lib/print-service"
import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"

const ActionCell = ({ transaction }: { transaction: SerializedStockTransaction }) => {
  const { currency } = useCurrency(); // We can use hook here!
  // Note: Company Name is not yet in global context, we might default it or add it to context later.
  // For now we default or grab from transaction if available.
  const companyName = "Stock Management";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => printInvoice(transaction, currency, companyName)}
      title="Print Receipt"
    >
      <Printer className="h-4 w-4 text-muted-foreground hover:text-primary" />
    </Button>
  )
}