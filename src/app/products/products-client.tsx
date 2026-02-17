"use client";

import { useState, useCallback } from "react";
import { DataTable } from "./data-table";
import { columns, SerializedProduct } from "./columns";
import SearchInput from "@/components/searchInput";
import { Category, Warehouse } from "@/generated/prisma";
import DropdownFilter from "@/components/DropdownFilter";
import { Button } from "@/components/ui/button";
import { Printer, Package } from "lucide-react";

import { ImportProductDialog } from "@/components/products/ImportProductDialog";
import { printBarcodeLabels } from "@/lib/barcode-service";
import EntityPageHeader from "@/components/EntityPageHeader";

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
        <div className="flex flex-col gap-6">
            <EntityPageHeader
                title="Products"
                description="Manage your inventory items, pricing, and stock details"
                icon={Package}
                addHref="/products/add"
                addLabel="Add Product"
                count={products.length}
                gradientFrom="from-indigo-500"
                gradientTo="to-violet-600"
            />

            <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
                    <SearchInput
                        className="w-full sm:w-96"
                        placeholder="Search Product by name, SKU, or barcode"
                        onChange={setSearch}
                        value={search}
                        autofocus={true}
                    />
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <ImportProductDialog />
                        {selectedProducts.length > 0 && (
                            <Button
                                variant="outline"
                                onClick={handleBulkPrint}
                                className="gap-2 border-primary text-primary hover:bg-primary/5"
                            >
                                <Printer className="w-4 h-4" />
                                Print ({selectedProducts.length}) Labels
                            </Button>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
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
                </div>
            </div>

            <DataTable
                columns={columns}
                data={filtered}
                onSelectionChange={handleSelectionChange}
            />
        </div>
    );
}
