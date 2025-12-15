"use client"

import { useState } from "react"
import { DataTable } from "@/app/products/data-table"
import { columns, StockWithRelations } from "./columns"
import SearchInput from "@/components/searchInput"
import DropdownFilter from "@/components/DropdownFilter"

interface AdjustmentClientProps {
    data: StockWithRelations[]
    warehouses: { label: string; value: string }[]
}

export default function AdjustmentClient({ data, warehouses }: AdjustmentClientProps) {
    const [search, setSearch] = useState("")
    const [warehouseFilter, setWarehouseFilter] = useState<string[]>([])

    const filteredData = data.filter((item) => {
        const matchesSearch =
            item.Product.name.toLowerCase().includes(search.toLowerCase()) ||
            item.Product.sku.toLowerCase().includes(search.toLowerCase());

        const matchesWarehouse =
            warehouseFilter.length === 0 ||
            warehouseFilter.includes(item.warehouseId);

        return matchesSearch && matchesWarehouse;
    });

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight">Stock Adjustment</h1>
                <p className="text-muted-foreground">Find a product to perform a stocktake correction.</p>
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="w-full md:w-96">
                    <SearchInput
                        placeholder="Search SKU or Product Name..."
                        value={search}
                        onChange={setSearch}
                    />
                </div>
                <DropdownFilter
                    label="Filter by Warehouse"
                    options={warehouses}
                    selected={warehouseFilter}
                    onChange={setWarehouseFilter}
                />
            </div>

            <DataTable columns={columns} data={filteredData} />
        </div>
    )
}
