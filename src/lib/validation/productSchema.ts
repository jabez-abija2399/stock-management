import { z } from 'zod';

export const productSchema = z.object({
  name: z.string(),
  sku: z.string(),
  description: z.string().optional(),
  image: z.string().optional(),
  categoryId: z.string().uuid({ message: "category is required" }),
  warehouseId: z.string().uuid({ message: "warehouse is required" }),
});


export type ProductInput = z.infer<typeof productSchema>;