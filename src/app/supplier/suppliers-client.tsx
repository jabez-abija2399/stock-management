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


interface SuppliersClientProps {
    suppliers: Supplier[];
}



export default function SuppliersClient({ suppliers }: SuppliersClientProps) {
    const [search, setSearch] = useState("");
    const [supplier, setSupplier] = useState<string[]>([]);
    // Optional: filter products based on search


    const filtered = suppliers.filter(
        (p) =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.id.toLowerCase().includes(search.toLowerCase()) ||
            p.email?.toLowerCase().includes(search.toLowerCase()) ||
            p.phone?.toLowerCase().includes(search.toLowerCase()) ||
            p.address?.toLowerCase().includes(search.toLowerCase())

    );



    return (
        <div className="flex flex-col gap-4">
            <div className="flex  items-center w-full justify-between">
                <h1 className="text-3xl font-bold">Suppliers</h1>
                <Button size="icon"
                    className="flex items-center gap-2 justify-center w-[150px] ">
                    <Link href="/supplier/add" className="flex items-center gap-2 justify-center w-[150px] ">
                        <PlusIcon className="w-4 h-4" />
                        Add Supplier
                    </Link>
                </Button>
            </div>
            <div className="flex  items-center gap-4">
                <SearchInput
                    className="w-96  mt-4"
                    placeholder="Search Supplier by name, ID, email, phone, or address"
                    onChange={setSearch}
                    value={search}
                    autofocus={true}
                />
                <DropdownFilter
                    label="All Suppliers"
                    options={suppliers.map((supplier) => ({ label: supplier.name, value: supplier.id }))}
                    selected={supplier}
                    onChange={setSupplier}
                />
                <DropdownFilter
                    label="All Suppliers"
                    options={suppliers.map((supplier) => ({ label: supplier.name, value: supplier.id }))}
                    selected={supplier}
                    onChange={setSupplier}
                />
            </div>
            <DataTable columns={columns} data={filtered} />
        </div>
    );
}
