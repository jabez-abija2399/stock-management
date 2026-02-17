"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { warehouseSchema, WarehouseInput } from "@/lib/validation/warehouseSchema"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Building2 } from "lucide-react"
import { useCreateWarehouse } from "@/lib/hooks/useCreateWarehouse"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function WarehouseForm() {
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
      router.push("/warehouse")
      router.refresh()
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })

  return (
    <div className="max-w-lg mx-auto">
      <Button variant="ghost" asChild className="mb-6 gap-2 text-muted-foreground hover:text-foreground">
        <Link href="/warehouse">
          <ArrowLeft className="w-4 h-4" />
          Back to Warehouses
        </Link>
      </Button>

      <Card className="shadow-lg border-0 bg-gradient-to-b from-card to-card/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 shadow-md">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Add New Warehouse</CardTitle>
              <CardDescription>Create a new storage location</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Warehouse Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g. Main Warehouse, Distribution Center..."
                className="h-11"
              />
              {errors.name && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-medium">
                Location
              </Label>
              <Input
                id="location"
                {...register("location")}
                placeholder="e.g. 123 Main Street, Building A..."
                className="h-11"
              />
              {errors.location && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                  {errors.location.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={createWarehouse.isPending}
              className="w-full h-11 bg-gradient-to-r from-blue-500 to-cyan-600 hover:opacity-90 transition-all shadow-md text-white cursor-pointer"
            >
              {createWarehouse.isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </span>
              ) : (
                "Add Warehouse"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
