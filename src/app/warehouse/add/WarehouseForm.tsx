"use client"

// components/ProductForm.tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { warehouseSchema, WarehouseInput } from "@/lib/validation/warehouseSchema"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useCreateWarehouse } from "@/lib/hooks/useCreateWarehouse"

export default function CustomerForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<WarehouseInput>({
    resolver: zodResolver(warehouseSchema),
    defaultValues: {
      name: "",
      location: "",
    }
  })
  const createWarehouse = useCreateWarehouse()
  const router = useRouter()
  const onSubmit = (data: WarehouseInput) => createWarehouse.mutate(data, {
    onSuccess: () => {
      toast.success("Warehouse created successfully")
      router.push("/warehouses")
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
        <input {...register("location")} placeholder="Location" className="w-full" />
        {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>}
        {createWarehouse.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <button type="submit" className="w-full cursor-pointer bg-primary text-white p-2 rounded-md hover:bg-primary/90">
          Add Customer
        </button>}
      </form>
    </div>
  )
}
