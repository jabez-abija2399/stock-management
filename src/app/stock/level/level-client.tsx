"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Product, StockTransaction } from "@/generated/prisma";


interface SerializedStockLevel extends Omit<StockTransaction, 'unitCost' | 'totalCost' | 'unitPrice' | 'totalValue'> {
  Product: Product;
  // Override Decimal fields with serialized number types
  unitCost: number | null;
  totalCost: number | null;
  unitPrice: number | null;
  totalValue: number | null;
}

interface LevelClientProps {
  products: SerializedStockLevel[];
}

export default function StockLevelClient({ products }: LevelClientProps) {
  const [search, setSearch] = useState("");

  console.log("products", products)



  return (
    <div className="flex flex-col gap-4">
      <div className="flex  items-center w-full justify-between">
        <h1 className="text-3xl font-bold">Stock Level</h1>

      </div>
      <div className="flex  items-center gap-4">
        <SearchInput
          className="w-96  mt-4"
          placeholder="Search by product name or SKU"
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
      </div>
      <DataTable columns={columns} data={products} />
    </div>
  );
}
