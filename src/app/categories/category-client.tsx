"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Category } from "@/generated/prisma";
import { LayoutGrid } from "lucide-react";
import EntityPageHeader from "@/components/EntityPageHeader";

interface CategoryClientProps {
  categories: Category[];
}

export default function CategoryClient({ categories }: CategoryClientProps) {
  const [search, setSearch] = useState("");

  const filtered = categories.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <EntityPageHeader
        title="Categories"
        description="Organize your products into categories for better inventory management"
        icon={LayoutGrid}
        addHref="/categories/add"
        addLabel="Add Category"
        count={categories.length}
        gradientFrom="from-violet-500"
        gradientTo="to-purple-600"
      />

      <div className="flex items-center gap-4">
        <SearchInput
          className="w-full max-w-sm"
          placeholder="Search categories by name..."
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
