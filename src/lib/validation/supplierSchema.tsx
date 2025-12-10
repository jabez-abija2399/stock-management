import { z } from 'zod';

export const supplierSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  address: z.string(),
});


export type SupplierInput = z.infer<typeof supplierSchema>;