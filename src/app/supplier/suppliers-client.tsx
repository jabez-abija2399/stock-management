"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Supplier } from "@/generated/prisma";
import { Truck } from "lucide-react";
import EntityPageHeader from "@/components/EntityPageHeader";

interface SuppliersClientProps {
    suppliers: Supplier[];
}

export default function SuppliersClient({ suppliers }: SuppliersClientProps) {
    const [search, setSearch] = useState("");

    const filtered = suppliers.filter(
        (p) =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.email?.toLowerCase().includes(search.toLowerCase()) ||
            p.phone?.toLowerCase().includes(search.toLowerCase()) ||
            p.address?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col gap-6">
            <EntityPageHeader
                title="Suppliers"
                description="Manage your suppliers and vendor partnerships"
                icon={Truck}
                addHref="/supplier/add"
                addLabel="Add Supplier"
                count={suppliers.length}
                gradientFrom="from-rose-500"
                gradientTo="to-pink-600"
            />

            <div className="flex items-center gap-4">
                <SearchInput
                    className="w-full max-w-sm"
                    placeholder="Search by name, email, phone, or address..."
                    onChange={setSearch}
                    value={search}
                    autofocus={true}
                />
            </div>

            <DataTable columns={columns} data={filtered} />
        </div>
    );
}
