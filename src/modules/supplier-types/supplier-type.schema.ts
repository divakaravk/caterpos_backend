import { z } from 'zod';

export const createSupplierTypeSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional().nullable(),
  sortOrder: z.number().int().optional().default(0),
});

export const updateSupplierTypeSchema = createSupplierTypeSchema
  .partial()
  .extend({ isActive: z.boolean().optional() });

export type CreateSupplierTypeInput = z.infer<typeof createSupplierTypeSchema>;
export type UpdateSupplierTypeInput = z.infer<typeof updateSupplierTypeSchema>;
