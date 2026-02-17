import { z } from 'zod';

export const productSchema = z.object({
  name: z.string(),
  sku: z.string(),
  description: z.string().optional(),
  image: z.string().optional(),
  costPrice: z.coerce.number().min(0, "Cost must be a positive number"),
  sellPrice: z.coerce.number().min(0, "Price must be a positive number"),
  categoryId: z.string().min(1, "category is required"),
  warehouseId: z.string().min(1, "warehouse is required"),  
});


export type ProductInput = z.infer<typeof productSchema>;