import { z } from 'zod';

export const warehouseSchema = z.object({
  name: z.string(),
  location: z.string().optional(), // ✅ match Prisma
});


export type WarehouseInput = z.infer<typeof warehouseSchema>;