"use client"

import { useState } from "react"
import { DataTable } from "@/app/products/data-table"
import { columns, StockWithRelations } from "./columns"
import SearchInput from "@/components/searchInput"
import DropdownFilter from "@/components/DropdownFilter"
import EntityPageHeader from "@/components/EntityPageHeader"
import { ClipboardList } from "lucide-react"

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
        <div className="flex flex-col gap-6 p-4">
            <EntityPageHeader
                title="Stock Adjustment"
                description="Perform stock corrections, cycle counts, and inventory reconciliations"
                icon={ClipboardList}
                addHref="#" // No add button needed here, actions are per row
                addLabel="" // Hidden
                count={data.length}
                gradientFrom="from-slate-500"
                gradientTo="to-gray-600"
            />
            {/* Hide the add button since we passed empty label/href */}
            <style jsx global>{`
                a[href="#"] { display: none; }
            `}</style>

            <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <SearchInput
                    className="w-full md:w-96"
                    placeholder="Search by SKU or Product Name..."
                    value={search}
                    onChange={setSearch}
                />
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
