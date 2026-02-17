"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Category } from "@/generated/prisma"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDeleteCategory } from "@/lib/hooks/useCategories"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

function DeleteCategoryButton({ id }: { id: string }) {
  const deleteCategory = useDeleteCategory()
  const router = useRouter()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
      onClick={() => {
        if (confirm("Are you sure you want to delete this category?")) {
          deleteCategory.mutate(id, {
            onSuccess: () => {
              toast.success("Category deleted")
              router.refresh()
            },
            onError: (error) => toast.error(error.message),
          })
        }
      }}
      disabled={deleteCategory.isPending}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  )
}

export const columns: ColumnDef<Category>[] = [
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
    header: "Category Name",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <DeleteCategoryButton id={row.original.id} />,
    size: 50,
  },
]