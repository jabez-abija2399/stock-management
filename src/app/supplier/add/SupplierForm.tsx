"use client"

// components/ProductForm.tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { supplierSchema, SupplierInput } from "@/lib/validation/supplierSchema"
import { useCreateSupplier } from "@/lib/hooks/useSuppliers"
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
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
    }
  })
  const createSupplier = useCreateSupplier()
  const router = useRouter()
  const onSubmit = (data: SupplierInput) => createSupplier.mutate(data, {
    onSuccess: () => {
      toast.success("Supplier created successfully")
      router.push("/supplier")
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
        <input {...register("email")} placeholder="Email" className="w-full" />
        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        <input {...register("phone")} placeholder="Phone" className="w-full" />
        {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
        <input {...register("address")} placeholder="Address" className="w-full" />
        {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
        {createSupplier.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <button type="submit" className="w-full cursor-pointer bg-primary text-white p-2 rounded-md hover:bg-primary/90">
          Add Supplier
        </button>}
        </form>
    </div>
  )
}
