"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Warehouse } from "@/generated/prisma"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDeleteWarehouse } from "@/lib/hooks/useCreateWarehouse"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

function DeleteWarehouseButton({ id }: { id: string }) {
  const deleteWarehouse = useDeleteWarehouse()
  const router = useRouter()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
      onClick={() => {
        if (confirm("Are you sure you want to delete this warehouse?")) {
          deleteWarehouse.mutate(id, {
            onSuccess: () => {
              toast.success("Warehouse deleted")
              router.refresh()
            },
            onError: (error) => toast.error(error.message),
          })
        }
      }}
      disabled={deleteWarehouse.isPending}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  )
}

export const columns: ColumnDef<Warehouse>[] = [
  {
    id: "index",
    header: "#",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm font-medium">
        {row.index + 1}
      </span>
    ),
    size: 50,
  },
  {
    accessorKey: "name",
    header: "Warehouse Name",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "location",
    header: "Location",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.location || "—"}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <DeleteWarehouseButton id={row.original.id} />,
    size: 50,
  },
]