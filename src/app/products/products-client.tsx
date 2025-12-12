"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Category, Product, Supplier, Warehouse } from "@/generated/prisma";
import DropdownFilter from "@/components/DropdownFilter";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

import Link from "next/link";


interface ProductWithRelations extends Product {
  Category: Category;
  Supplier: Supplier;
  Warehouse: Warehouse;
}

interface ProductsClientProps {
  products: ProductWithRelations[];
  categories: Category[];
  suppliers: Supplier[];
  warehouses: Warehouse[];
}

export default function ProductsClient({ products, categories, suppliers, warehouses }: ProductsClientProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string[]>([]);
  const [supplier, setSupplier] = useState<string[]>([]);
  const [warehouse, setWarehouse] = useState<string[]>([]);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.Supplier.name.toLowerCase().includes(search.toLowerCase()) ||
      p.Warehouse.name.toLowerCase().includes(search.toLowerCase()) ||
      p.Category.name.toLowerCase().includes(search.toLowerCase())
  );



  return (
    <div className="flex flex-col gap-4">
      <div className="flex  items-center w-full justify-between">
        <h1 className="text-3xl font-bold">Products</h1>
        <Button size="icon"
          className="flex items-center gap-2 justify-center w-[150px] ">
          <Link href="/products/add" className="flex items-center gap-2 justify-center w-[150px] ">
            <PlusIcon className="w-4 h-4" />
            Add Product
          </Link>
        </Button>
      </div>
      <div className="flex  items-center gap-4">
        <SearchInput
          className="w-96  mt-4"
          placeholder="Search Product by name, SKU, or barcode"
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
        <DropdownFilter
          label="All Categories"
          options={categories.map((category) => ({ label: category.name, value: category.id }))}
          selected={category}
          onChange={setCategory}
        />
        <DropdownFilter
          label="All Suppliers"
          options={suppliers.map((supplier) => ({ label: supplier.name, value: supplier.id }))}
          selected={supplier}
          onChange={setSupplier}
        />
        <DropdownFilter
          label="All Warehouses"
          options={warehouses.map((warehouse) => ({ label: warehouse.name, value: warehouse.id }))}
          selected={warehouse}
          onChange={setWarehouse}
        />
      </div>
      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
