"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeftRight } from "lucide-react"
/* import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu" */
import { Stock, Product, Category, Warehouse } from "@/generated/prisma"
import { useState } from "react"
import { AdjustmentDialog } from "@/components/stock/AdjustmentDialog"

// Helper type for serialized product
type SerializedProduct = Omit<Product, "costPrice" | "sellPrice"> & {
    costPrice: number
    sellPrice: number
}

// Define the shape of data including relations
export type StockWithRelations = Stock & {
    Product: SerializedProduct & {
        Category: Category
        Warehouse: Warehouse
        Stock: Stock[]
    }
    Warehouse: Warehouse
}

const ActionCell = ({ stock }: { stock: StockWithRelations }) => {
    const [open, setOpen] = useState(false)

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1 text-xs font-medium"
                onClick={() => setOpen(true)}
            >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Adjust
            </Button>
            <AdjustmentDialog
                open={open}
                onOpenChange={setOpen}
                stock={stock}
            />
        </>
    )
}

export const columns: ColumnDef<StockWithRelations>[] = [
    {
        accessorKey: "Product.sku",
        header: "SKU",
        cell: ({ row }) => <span className="text-xs font-mono text-muted-foreground">{row.original.Product.sku}</span>,
    },
    {
        accessorKey: "Product.name",
        header: "Product Name",
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium text-sm">{row.original.Product.name}</span>
                <span className="text-xs text-muted-foreground">{row.original.Product.Category.name}</span>
            </div>
        ),
    },
    {
        accessorKey: "Warehouse.name",
        header: "Warehouse",
        cell: ({ row }) => (
            <Badge variant="outline" className="font-normal text-xs">
                {row.original.Warehouse.name}
            </Badge>
        ),
    },
    {
        accessorKey: "quantity",
        header: "Current Level",
        cell: ({ row }) => {
            const qty = row.original.quantity
            const min = row.original.minLevel || 0

            let colorClass = "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
            if (qty <= 0) colorClass = "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
            else if (qty <= min) colorClass = "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"

            return (
                <Badge variant="secondary" className={`font-mono ${colorClass}`}>
                    {qty}
                </Badge>
            )
        },
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => <ActionCell stock={row.original} />,
    },
]
