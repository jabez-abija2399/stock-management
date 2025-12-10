"use client"

// components/ProductForm.tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { productSchema, ProductInput } from "@/lib/validation/productSchema"
import { useCreateProduct } from "@/lib/hooks/useProducts"
import { Category, Supplier, Warehouse } from "@/generated/prisma"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

interface SupplierFormProps {
  categories: Category[]
  suppliers: Supplier[]
  warehouses: Warehouse[]
}

export default function SupplierForm({ categories, suppliers, warehouses, }: SupplierFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<SupplierInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      quantity: 0,
      price: 0,
      categoryId: "",
      supplierId: "",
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
        <input type="number" {...register("quantity", { valueAsNumber: true })} placeholder="Quantity" className="w-full" />
        {errors.quantity && <p className="text-red-500 text-sm mt-1">{errors.quantity.message}</p>}
        <input type="number" {...register("price", { valueAsNumber: true })} placeholder="Price" className="w-full" />
        {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
        <select {...register("categoryId")} className="w-full">

          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        {errors.categoryId && <span className="text-red-500 text-sm mt-1">{errors.categoryId.message}</span>}
        <select {...register("supplierId")} className="w-full">

          <option value="">Select a supplier</option>
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
          ))}
        </select>
        {errors.supplierId && <span className="text-red-500 text-sm mt-1">{errors.supplierId.message}</span>}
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
