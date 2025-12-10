import { z } from 'zod';

export const customerSchema = z.object({
  name: z.string(),
  phone: z.string().optional(), // ✅ match Prisma
  email: z.string().optional(),
  address: z.string().optional(),
});


export type CustomerInput = z.infer<typeof customerSchema>;