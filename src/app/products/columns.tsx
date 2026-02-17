"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Product, Category, Warehouse } from "@/generated/prisma"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Trash2, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useDeleteProduct } from "@/lib/hooks/useProducts"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

// Helper type for serialized product
export type SerializedProduct = Omit<Product, "costPrice" | "sellPrice"> & {
  costPrice: number
  sellPrice: number
  Category: Category
  Warehouse: Warehouse
}

function ProductActions({ id }: { id: string }) {
  const deleteProduct = useDeleteProduct()
  const router = useRouter()

  return (
    <div className="flex items-center gap-1">
      {/* Edit button placeholder - to be implemented */}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
        disabled
      >
        <Edit className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
        onClick={() => {
          if (confirm("Are you sure you want to delete this product?")) {
            deleteProduct.mutate(id, {
              onSuccess: () => {
                toast.success("Product deleted")
                router.refresh()
              },
              onError: (error) => toast.error(error.message),
            })
          }
        }}
        disabled={deleteProduct.isPending}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  )
}


export const columns: ColumnDef<SerializedProduct>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        onClick={(e) => e.stopPropagation()}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) => {
      const image = row.getValue("image") as string
      return (
        <div className="relative h-10 w-10 rounded-md overflow-hidden bg-muted border">
          {image ? (
            <Image
              src={image}
              alt={row.getValue("name")}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted text-[10px] text-muted-foreground">
              IMG
            </div>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-medium truncate max-w-[200px]">{row.getValue("name")}</span>
        <span className="text-xs text-muted-foreground">{row.original.sku}</span>
      </div>
    ),
  },
  {
    accessorKey: "sellPrice",
    header: "Price",
    cell: ({ row }) => {
      const price = parseFloat(row.getValue("sellPrice"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(price)

      return <div className="font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: "Category.name",
    header: "Category",
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-normal text-xs bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300 hover:bg-violet-200">
        {row.original.Category.name}
      </Badge>
    ),
  },
  {
    accessorKey: "Warehouse.name",
    header: "Warehouse",
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">{row.original.Warehouse.name}</span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <ProductActions id={row.original.id} />,
    size: 50,
  },
]