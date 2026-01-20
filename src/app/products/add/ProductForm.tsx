"use client"

// components/ProductForm.tsx
import { useState } from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { productSchema, ProductInput } from "@/lib/validation/productSchema"
import { useCreateProduct } from "@/lib/hooks/useProducts"
import { Category, Warehouse } from "@/generated/prisma"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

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

      // Upload to Supabase 'products' bucket (Assuming it exists, or use 'avatars' for now)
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
    <div className="flex flex-col gap-4">

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md">

        {/* Image Upload UI */}
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 rounded-md bg-muted border flex items-center justify-center overflow-hidden relative">
            {imageUrl ? (
              <Image src={imageUrl} alt="Preview" fill className="object-cover" />
            ) : (
              <span className="text-xs text-muted-foreground">No Image</span>
            )}
            {uploading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><Loader2 className="animate-spin text-white h-6 w-6" /></div>}
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Product Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>
        </div>

        <input {...register("name")} placeholder="Name" className="w-full" />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        <input {...register("sku")} placeholder="SKU" className="w-full" />
        {errors.sku && <p className="text-red-500 text-sm mt-1">{errors.sku.message}</p>}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground ml-1 mb-1 block">Cost Price</label>
            <input type="number" step="0.01" {...register("costPrice")} placeholder="0.00" className="w-full" />
            {errors.costPrice && <p className="text-red-500 text-sm mt-1">{errors.costPrice.message}</p>}
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground ml-1 mb-1 block">Selling Price</label>
            <input type="number" step="0.01" {...register("sellPrice")} placeholder="0.00" className="w-full" />
            {errors.sellPrice && <p className="text-red-500 text-sm mt-1">{errors.sellPrice.message}</p>}
          </div>
        </div>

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
