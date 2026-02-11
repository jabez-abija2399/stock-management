"use client";

import { useState, useCallback } from "react";
import { DataTable } from "./data-table";
import { columns, SerializedProduct } from "./columns";
import SearchInput from "@/components/searchInput";
import { Category, Warehouse } from "@/generated/prisma";
import DropdownFilter from "@/components/DropdownFilter";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

import Link from "next/link";
import { ImportProductDialog } from "@/components/products/ImportProductDialog";
import { printBarcodeLabels } from "@/lib/barcode-service";
import { Printer } from "lucide-react";





interface ProductsClientProps {
    products: SerializedProduct[];
    categories: Category[];
    warehouses: Warehouse[];
}

export default function ProductsClient({ products, categories, warehouses }: ProductsClientProps) {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState<string[]>([]);
    const [warehouse, setWarehouse] = useState<string[]>([]);
    const [selectedProducts, setSelectedProducts] = useState<SerializedProduct[]>([]);

    const filtered = products.filter(
        (p) =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.sku.toLowerCase().includes(search.toLowerCase()) ||
            p.Warehouse.name.toLowerCase().includes(search.toLowerCase()) ||
            p.Category.name.toLowerCase().includes(search.toLowerCase())
    );

    const handleBulkPrint = () => {
        const items = selectedProducts.map(p => ({
            sku: p.sku,
            productName: p.name
        }));
        printBarcodeLabels(items);
    };




    const handleSelectionChange = useCallback((rows: SerializedProduct[]) => {
        setSelectedProducts(rows);
    }, []);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex  items-center w-full justify-between">
                <h1 className="text-3xl font-bold">Products</h1>
                <div className="flex items-center gap-2">
                    <ImportProductDialog />
                    <Button size="icon"
                        className="flex items-center gap-2 justify-center w-[150px] ">
                        <Link href="/products/add" className="flex items-center gap-2 justify-center w-[150px] ">

                            <PlusIcon className="w-4 h-4" />
                            Add Product
                        </Link>
                    </Button>
                </div>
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
                    label="All Warehouses"
                    options={warehouses.map((warehouse) => ({ label: warehouse.name, value: warehouse.id }))}
                    selected={warehouse}
                    onChange={setWarehouse}
                />
                {selectedProducts.length > 0 && (
                    <Button
                        variant="outline"
                        onClick={handleBulkPrint}
                        className="mt-4 gap-2 border-primary text-primary hover:bg-primary/5"
                    >
                        <Printer className="w-4 h-4" />
                        Print ({selectedProducts.length}) Labels
                    </Button>
                )}
            </div>
            <DataTable
                columns={columns}
                data={filtered}
                onSelectionChange={handleSelectionChange}
            />
        </div>
    );
}
