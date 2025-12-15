"use client"

import { useState } from "react"
import { DataTable } from "@/app/products/data-table" // Reusing your existing table component
import { columns, StockWithRelations } from "./columns"
import SearchInput from "@/components/searchInput"
import DropdownFilter from "@/components/DropdownFilter"

interface StockClientProps {
  data: StockWithRelations[]
  warehouses: { label: string; value: string }[]
}

export default function StockClient({ data, warehouses }: StockClientProps) {
  const [search, setSearch] = useState("")
  const [warehouseFilter, setWarehouseFilter] = useState<string[]>([])

  // Filter data based on search and warehouse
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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Stock Levels</h1>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="w-full md:w-96">
            <SearchInput
                placeholder="Search products..."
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