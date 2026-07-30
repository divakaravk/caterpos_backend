import { z } from 'zod';

const workerSchema = z.object({
  name: z.string().min(1, 'Worker name is required'),
  phone: z.string().optional().nullable(),
});

export const createSupplierSchema = z.object({
  supplierTypeId: z.string().uuid('Supplier type is required'),
  name: z.string().min(2, 'Name is required'),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  workers: z.array(workerSchema).optional().default([]),
});

export const updateSupplierSchema = createSupplierSchema.partial().extend({
  workers: z.array(workerSchema).optional(),
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
