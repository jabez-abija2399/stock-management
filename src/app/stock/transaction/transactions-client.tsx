"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { StockTransaction, Product, Supplier, Customer, User } from "@/generated/prisma";
import DropdownFilter from "@/components/DropdownFilter";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

import Link from "next/link";


interface SerializedStockTransaction extends Omit<StockTransaction, 'unitCost' | 'totalCost' | 'unitPrice' | 'totalValue'> {
  Product: Product;
  Supplier: Supplier | null;
  Customer: Customer | null;
  User: User;
  // Override Decimal fields with serialized number types
  unitCost: number | null;
  totalCost: number | null;
  unitPrice: number | null;
  totalValue: number | null;
}

interface TransactionsClientProps {
  transactions: SerializedStockTransaction[];
  products: Product[];
}

export default function StockTransactionClient({ transactions, products }: TransactionsClientProps) {
  const [search, setSearch] = useState("");
  const [stockType, setStockType] = useState<string[]>([]);

  const filtered = transactions.filter(
    (t) => {
      const matchesSearch = t.Product.name.toLowerCase().includes(search.toLowerCase()) ||
        t.Product.sku.toLowerCase().includes(search.toLowerCase());

      const matchesType = stockType.length === 0 || stockType.includes(t.type.toLowerCase());

      return matchesSearch && matchesType;
    }
  );



  return (
    <div className="flex flex-col gap-4">
      <div className="flex  items-center w-full justify-between">
        <h1 className="text-3xl font-bold">Stock Transactions</h1>
        <Button size="icon"
          className="flex items-center gap-2 justify-center w-[150px] ">
          <Link href="/stock/transaction/add" className="flex items-center gap-2 justify-center w-[150px] ">
            <PlusIcon className="w-4 h-4" />
            Add Transaction
          </Link>
        </Button>
      </div>
      <div className="flex  items-center gap-4">
        <SearchInput
          className="w-96  mt-4"
          placeholder="Search by product name or SKU"
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
        <DropdownFilter
          label="Stock type"
          options={[{ label: "In", value: "in" }, { label: "Out", value: "out" }]}
          selected={stockType}
          onChange={setStockType}
        />
      </div>
      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
