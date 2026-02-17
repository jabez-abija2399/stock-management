"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { categorySchema, CategoryInput } from "@/lib/validation/categorySchema"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, LayoutGrid } from "lucide-react"
import { useCreateCategory } from "@/lib/hooks/useCategories"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import Link from "next/link"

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
    <div className="max-w-lg mx-auto">
      <Button variant="ghost" asChild className="mb-6 gap-2 text-muted-foreground hover:text-foreground">
        <Link href="/categories">
          <ArrowLeft className="w-4 h-4" />
          Back to Categories
        </Link>
      </Button>

      <Card className="shadow-lg border-0 bg-gradient-to-b from-card to-card/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-md">
              <LayoutGrid className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Add New Category</CardTitle>
              <CardDescription>Create a new product category</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Category Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g. Electronics, Clothing, Food..."
                className="h-11"
              />
              {errors.name && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                  {errors.name.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={createCategory.isPending}
              className="w-full h-11 bg-gradient-to-r from-violet-500 to-purple-600 hover:opacity-90 transition-all shadow-md text-white cursor-pointer"
            >
              {createCategory.isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </span>
              ) : (
                "Add Category"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
