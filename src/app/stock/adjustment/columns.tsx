"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Stock, Product, Warehouse } from "@/generated/prisma"
// import { AdjustStockDialog } from "../levels/adjust-stock-dialog"
import { AdjustStockDialog } from "@/components/stock/AdjustStockDialog";

// Reuse types or redefine, redefinition is safer for independence
export type StockWithRelations = Stock & {
    Product: Product;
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
