"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { purchaserSchema, PurchaserInput } from "@/lib/validation/purchaserScema"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, ShoppingCart } from "lucide-react"
import { useCreatePurchaser } from "@/lib/hooks/usePurchaser"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import Link from "next/link"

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
      router.push("/purchaser")
      router.refresh()
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })

  return (
    <div className="max-w-lg mx-auto">
      <Button variant="ghost" asChild className="mb-6 gap-2 text-muted-foreground hover:text-foreground">
        <Link href="/purchaser">
          <ArrowLeft className="w-4 h-4" />
          Back to Purchasers
        </Link>
      </Button>

      <Card className="shadow-lg border-0 bg-gradient-to-b from-card to-card/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 shadow-md">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Add New Purchaser</CardTitle>
              <CardDescription>Add a purchasing agent to your team</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g. Jane Smith"
                className="h-11"
              />
              {errors.name && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">Phone</Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  placeholder="e.g. +1 234 567 890"
                  className="h-11"
                />
                {errors.phone && (
                  <p className="text-destructive text-sm flex items-center gap-1">
                    <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="e.g. jane@company.com"
                  className="h-11"
                />
                {errors.email && (
                  <p className="text-destructive text-sm flex items-center gap-1">
                    <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="department" className="text-sm font-medium">Department</Label>
              <Input
                id="department"
                {...register("department")}
                placeholder="e.g. Procurement, IT, Operations..."
                className="h-11"
              />
              {errors.department && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                  {errors.department.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={createPurchaser.isPending}
              className="w-full h-11 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 transition-all shadow-md text-white cursor-pointer"
            >
              {createPurchaser.isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </span>
              ) : (
                "Add Purchaser"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
