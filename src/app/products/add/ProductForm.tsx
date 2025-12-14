"use client"

// components/ProductForm.tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { productSchema, ProductInput } from "@/lib/validation/productSchema"
import { useCreateProduct } from "@/lib/hooks/useProducts"
import { Category, Warehouse } from "@/generated/prisma"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

interface ProductFormProps {
  categories: Category[]
  warehouses: Warehouse[]
}

export default function ProductForm({ categories, warehouses }: ProductFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      description: "",
      categoryId: "",
      warehouseId: "",
    }
  })
  const createProduct = useCreateProduct()
  const router = useRouter()
  const onSubmit = (data: ProductInput) => createProduct.mutate(data, {
    onSuccess: () => {
      toast.success("Product created successfully")
      router.push("/products")
      router.refresh()
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })
  return (
    <div className="flex flex-col gap-4">

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md">
        <input {...register("name")} placeholder="Name" className="w-full" />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        <input {...register("sku")} placeholder="SKU" className="w-full" />
        {errors.sku && <p className="text-red-500 text-sm mt-1">{errors.sku.message}</p>}
        <textarea {...register("description")} placeholder="Description (optional)" className="w-full" rows={3} />
        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
        <select {...register("categoryId")} className="w-full">

          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        {errors.categoryId && <span className="text-red-500 text-sm mt-1">{errors.categoryId.message}</span>}
        <select {...register("warehouseId")} className="w-full">

          <option value="">Select a warehouse</option>
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
          ))}
        </select>
        {errors.warehouseId && <span className="text-red-500 text-sm mt-1">{errors.warehouseId.message}</span>}
        {createProduct.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <button type="submit" className="w-full cursor-pointer bg-primary text-white p-2 rounded-md hover:bg-primary/90">
          Add Product
        </button>}
      </form>
    </div>
  )
}
