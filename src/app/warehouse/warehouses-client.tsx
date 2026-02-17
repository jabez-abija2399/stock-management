"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Warehouse } from "@/generated/prisma";
import { Building2 } from "lucide-react";
import EntityPageHeader from "@/components/EntityPageHeader";

interface WarehousesClientProps {
  warehouses: Warehouse[];
}

export default function WarehousesClient({ warehouses }: WarehousesClientProps) {
  const [search, setSearch] = useState("");

  const filtered = warehouses.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <EntityPageHeader
        title="Warehouses"
        description="Manage your storage locations and warehouse facilities"
        icon={Building2}
        addHref="/warehouse/add"
        addLabel="Add Warehouse"
        count={warehouses.length}
        gradientFrom="from-blue-500"
        gradientTo="to-cyan-600"
      />

      <div className="flex items-center gap-4">
        <SearchInput
          className="w-full max-w-sm"
          placeholder="Search by name or location..."
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
