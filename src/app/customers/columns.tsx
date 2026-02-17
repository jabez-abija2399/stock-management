"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Customer } from "@/generated/prisma"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDeleteCustomer } from "@/lib/hooks/useCustomers"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

function DeleteCustomerButton({ id }: { id: string }) {
  const deleteCustomer = useDeleteCustomer()
  const router = useRouter()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
      onClick={() => {
        if (confirm("Are you sure you want to delete this customer?")) {
          deleteCustomer.mutate(id, {
            onSuccess: () => {
              toast.success("Customer deleted")
              router.refresh()
            },
            onError: (error) => toast.error(error.message),
          })
        }
      }}
      disabled={deleteCustomer.isPending}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  )
}

export const columns: ColumnDef<Customer>[] = [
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
    accessorKey: "address",
    header: "Address",
    cell: ({ row }) => (
      <span className="text-muted-foreground truncate max-w-[200px] inline-block">
        {row.original.address || "—"}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <DeleteCustomerButton id={row.original.id} />,
    size: 50,
  },
]