import { z } from 'zod';

export const createSupplierSchema = z.object({
  supplierTypeId: z.string().uuid('Supplier type is required'),
  name: z.string().min(2, 'Name is required'),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const updateSupplierSchema = createSupplierSchema.partial();

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
