"use client"

import { useState } from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { productSchema, ProductInput } from "@/lib/validation/productSchema"
import { useCreateProduct } from "@/lib/hooks/useProducts"
import { Category, Warehouse } from "@/generated/prisma"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Package, UploadCloud } from "lucide-react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface ProductFormProps {
  categories: Category[]
  warehouses: Warehouse[]
}

export default function ProductForm({ categories, warehouses }: ProductFormProps) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      description: "",
      image: "",
      costPrice: 0.0,
      sellPrice: 0.0,
      categoryId: "",
      warehouseId: "",
    }
  })

  const [uploading, setUploading] = useState(false);
  const imageUrl = watch("image");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `product-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setValue("image", data.publicUrl);
      toast.success("Image uploaded!");
    } catch (err: any) {
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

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
    <div className="max-w-2xl mx-auto py-6">
      <Button variant="ghost" asChild className="mb-6 gap-2 text-muted-foreground hover:text-foreground">
        <Link href="/products">
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </Button>

      <Card className="shadow-lg border-0 bg-gradient-to-b from-card to-card/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Add New Product</CardTitle>
              <CardDescription>Create a new inventory item</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            {/* Image Upload Section */}
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="relative group w-32 h-32 flex-shrink-0 rounded-xl border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors bg-muted/30 overflow-hidden flex items-center justify-center cursor-pointer">
                {imageUrl ? (
                  <Image src={imageUrl} alt="Preview" fill className="object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-muted-foreground">
                    <UploadCloud className="w-6 h-6" />
                    <span className="text-[10px] font-medium uppercase">Upload</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={uploading}
                />
                {uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                    <Loader2 className="animate-spin text-white h-6 w-6" />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-4 w-full">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name <span className="text-destructive">*</span></Label>
                  <Input id="name" {...register("name")} placeholder="e.g. Wireless Headphones" />
                  {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sku">SKU (Stock Keeping Unit) <span className="text-destructive">*</span></Label>
                  <Input id="sku" {...register("sku")} placeholder="e.g. WH-1000XM4" />
                  {errors.sku && <p className="text-destructive text-sm">{errors.sku.message}</p>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categoryId">Category <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <select
                    {...register("categoryId")}
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                {errors.categoryId && <p className="text-destructive text-sm">{errors.categoryId.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="warehouseId">Warehouse <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <select
                    {...register("warehouseId")}
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                  >
                    <option value="">Select warehouse</option>
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
                {errors.warehouseId && <p className="text-destructive text-sm">{errors.warehouseId.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="costPrice">Cost Price</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">$</span>
                  <Input
                    type="number"
                    step="0.01"
                    id="costPrice"
                    {...register("costPrice")}
                    className="pl-7"
                    placeholder="0.00"
                  />
                </div>
                {errors.costPrice && <p className="text-destructive text-sm">{errors.costPrice.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sellPrice">Selling Price</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">$</span>
                  <Input
                    type="number"
                    step="0.01"
                    id="sellPrice"
                    {...register("sellPrice")}
                    className="pl-7"
                    placeholder="0.00"
                  />
                </div>
                {errors.sellPrice && <p className="text-destructive text-sm">{errors.sellPrice.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Product details..."
                rows={3}
                className="resize-none"
              />
              {errors.description && <p className="text-destructive text-sm">{errors.description.message}</p>}
            </div>

            <Button
              type="submit"
              disabled={createProduct.isPending || uploading}
              className="w-full h-11 bg-gradient-to-r from-indigo-500 to-violet-600 hover:opacity-90 transition-all shadow-md text-white cursor-pointer"
            >
              {createProduct.isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Product...
                </span>
              ) : (
                "Create Product"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
