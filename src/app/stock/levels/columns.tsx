"use client"

import { EditMinLevelDialog } from "./edit-min-level-dialog"
import { AdjustStockDialog } from "./adjust-stock-dialog"
import { ColumnDef } from "@tanstack/react-table"
import { Stock, Warehouse } from "@/generated/prisma"

import { SerializedProduct } from "@/app/products/columns";

// Define the shape of our data
export type StockWithRelations = Stock & {
    Product: SerializedProduct;
    Warehouse: Warehouse;
};

export const columns: ColumnDef<StockWithRelations>[] = [
    {
        accessorKey: "Product.name",
        header: "Product Name",
    },
    {
        accessorKey: "Product.sku",
        header: "SKU",
    },
    {
        accessorKey: "Warehouse.name",
        header: "Warehouse",
    },
    {
        accessorKey: "quantity",
        header: "Quantity",
        cell: ({ row }) => {
            const quantity = row.getValue("quantity") as number;
            return <div className="font-bold">{quantity}</div>;
        },
    },
    {
        accessorKey: "minLevel",
        header: "Min Level",
        cell: ({ row }) => {
            const min = row.getValue("minLevel") as number | null;
            return min ?? <span className="text-muted-foreground">-</span>;
        }
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const quantity = row.original.quantity;
            const minLevel = row.original.minLevel;

            if (quantity <= 0) {
                return <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">Out of Stock</span>;
            }

            if (minLevel !== null && quantity <= minLevel) {
                return <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">Low Stock</span>;
            }

            return <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">In Stock</span>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const stock = row.original;
            return (
                <div className="flex items-center gap-1">
                    <AdjustStockDialog stock={stock} />
                    <EditMinLevelDialog stock={stock} />
                </div>
            );
        },
    },
]