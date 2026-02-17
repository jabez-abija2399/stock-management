"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Customer } from "@/generated/prisma";
import { Users } from "lucide-react";
import EntityPageHeader from "@/components/EntityPageHeader";

interface CustomersClientProps {
  customers: Customer[];
}

export default function CustomersClient({ customers }: CustomersClientProps) {
  const [search, setSearch] = useState("");

  const filtered = customers.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.address?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <EntityPageHeader
        title="Customers"
        description="Manage your customer database and contact information"
        icon={Users}
        addHref="/customers/add"
        addLabel="Add Customer"
        count={customers.length}
        gradientFrom="from-emerald-500"
        gradientTo="to-teal-600"
      />

      <div className="flex items-center gap-4">
        <SearchInput
          className="w-full max-w-sm"
          placeholder="Search by name, phone, email, or address..."
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
