"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Purchaser } from "@/generated/prisma";
import { ShoppingCart } from "lucide-react";
import EntityPageHeader from "@/components/EntityPageHeader";

interface PurchasersClientProps {
  purchasers: Purchaser[];
}

export default function PurchasersClient({ purchasers }: PurchasersClientProps) {
  const [search, setSearch] = useState("");

  const filtered = purchasers.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <EntityPageHeader
        title="Purchasers"
        description="Manage purchasing agents and their department assignments"
        icon={ShoppingCart}
        addHref="/purchaser/add"
        addLabel="Add Purchaser"
        count={purchasers.length}
        gradientFrom="from-amber-500"
        gradientTo="to-orange-600"
      />

      <div className="flex items-center gap-4">
        <SearchInput
          className="w-full max-w-sm"
          placeholder="Search by name, phone, email, or department..."
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
