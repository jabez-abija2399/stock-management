"use client"

// components/ProductForm.tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { categorySchema, CategoryInput } from "@/lib/validation/categorySchema"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useCreateCategory } from "@/lib/hooks/useCategories"

export default function CategoryForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
    }
  })
  const createCategory = useCreateCategory()
  const router = useRouter()
  const onSubmit = (data: CategoryInput) => createCategory.mutate(data, {
    onSuccess: () => {
      toast.success("Category created successfully")
      router.push("/categories")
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
        {createCategory.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <button type="submit" className="w-full cursor-pointer bg-primary text-white p-2 rounded-md hover:bg-primary/90">
          Add Category
        </button>}
      </form>
    </div>
  )
}
