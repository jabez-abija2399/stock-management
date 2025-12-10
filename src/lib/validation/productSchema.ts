import { z } from 'zod';

export const productSchema = z.object({
  name: z.string(),
  sku: z.string(), // ✅ match Prisma
  price: z.number().positive(),
  quantity: z.number().int().nonnegative(),
  categoryId: z.string().uuid({ message: "category is required"}),
  supplierId: z.string().uuid({ message: "supplier is required"}),
  warehouseId: z.string().uuid({ message: "warehouse is required"}),
  expiryDate: z.string().optional(),
  batchNumber: z.string().optional(),
  barcode: z.string().optional(),
});


export type ProductInput = z.infer<typeof productSchema>;