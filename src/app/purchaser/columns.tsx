"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Purchaser } from "@/generated/prisma"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDeletePurchaser } from "@/lib/hooks/usePurchaser"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

function DeletePurchaserButton({ id }: { id: string }) {
  const deletePurchaser = useDeletePurchaser()
  const router = useRouter()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
      onClick={() => {
        if (confirm("Are you sure you want to delete this purchaser?")) {
          deletePurchaser.mutate(id, {
            onSuccess: () => {
              toast.success("Purchaser deleted")
              router.refresh()
            },
            onError: (error) => toast.error(error.message),
          })
        }
      }}
      disabled={deletePurchaser.isPending}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  )
}

export const columns: ColumnDef<Purchaser>[] = [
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
    header: "Name",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "phone",
    header: "Phone",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.phone || "—"}</span>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.email || "—"}</span>
    ),
  },
  {
    accessorKey: "department",
    header: "Department",
    cell: ({ row }) => row.original.department ? (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
        {row.original.department}
      </span>
    ) : (
      <span className="text-muted-foreground">—</span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <DeletePurchaserButton id={row.original.id} />,
    size: 50,
  },
]