"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import SearchInput from "@/components/searchInput";
import { Warehouse } from "@/generated/prisma";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

import Link from "next/link";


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
    <div className="flex flex-col gap-4">
      <div className="flex  items-center w-full justify-between">
        <h1 className="text-3xl font-bold">Warehouses</h1>
        <Button size="icon"
          className="flex items-center gap-2 justify-center w-[150px] ">
          <Link href="/warehouses/add" className="flex items-center gap-2 justify-center w-[150px] ">
            <PlusIcon className="w-4 h-4" />
            Add Warehouse
          </Link>
        </Button>
      </div>
      <div className="flex  items-center gap-4">
        <SearchInput
          className="w-96  mt-4"
          placeholder="Search Warehouse by name, location"
          onChange={setSearch}
          value={search}
          autofocus={true}
        />
      </div>
      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
