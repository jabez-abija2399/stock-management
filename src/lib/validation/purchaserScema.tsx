import { z } from 'zod';

export const purchaserSchema = z.object({
  name: z.string(),
  phone: z.string().optional(), // ✅ match Prisma
  email: z.string().optional(),
  department: z.string().optional(),
});


export type PurchaserInput = z.infer<typeof purchaserSchema>;