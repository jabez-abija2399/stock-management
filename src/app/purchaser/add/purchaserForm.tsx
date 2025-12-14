"use client"

// components/ProductForm.tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { purchaserSchema, PurchaserInput } from "@/lib/validation/purchaserScema"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useCreatePurchaser } from "@/lib/hooks/usePurchaser"

export default function PurchaserForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<PurchaserInput>({
    resolver: zodResolver(purchaserSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      department: "",
    }
  })
  const createPurchaser = useCreatePurchaser()
  const router = useRouter()
  const onSubmit = (data: PurchaserInput) => createPurchaser.mutate(data, {
    onSuccess: () => {
      toast.success("Purchaser created successfully")
      router.push("/purchasers")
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
        <input {...register("phone")} placeholder="Phone" className="w-full" />
        {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
        <input {...register("email")} placeholder="Email" className="w-full" />
        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        <input {...register("department")} placeholder="Department" className="w-full" />
        {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department.message}</p>}
        {createPurchaser.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <button type="submit" className="w-full cursor-pointer bg-primary text-white p-2 rounded-md hover:bg-primary/90">
          Add Purchaser
        </button>}
      </form>
    </div>
  )
}
