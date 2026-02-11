"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Stock, Warehouse } from "@/generated/prisma"
// import { AdjustStockDialog } from "../levels/adjust-stock-dialog"
import { AdjustStockDialog } from "@/components/stock/AdjustStockDialog";

import { SerializedProduct } from "@/app/products/columns";

// Reuse types or redefine, redefinition is safer for independence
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
        header: "Current Quantity",
        cell: ({ row }) => {
            return <div className="font-bold">{row.getValue("quantity")}</div>;
        },
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
            <AdjustStockDialog
                stockId={row.original.id}
                currentQty={row.original.quantity}
                productName={row.original.Product.name}
            />
        )
    }
]
