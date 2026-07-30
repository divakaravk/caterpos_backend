import { z } from 'zod';

const workerSchema = z.object({
  name: z.string().min(1, 'Worker name is required'),
  phone: z.string().optional().nullable(),
});

export const createContractorProfileSchema = z.object({
  contractorTypeId: z.string().uuid('Contractor type is required'),
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(4, 'Phone is required'),
  altPhone: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  workers: z.array(workerSchema).optional().default([]),
});

export const updateContractorProfileSchema = createContractorProfileSchema
  .partial()
  .extend({
    workers: z.array(workerSchema).optional(),
  });

export type CreateContractorProfileInput = z.infer<typeof createContractorProfileSchema>;
export type UpdateContractorProfileInput = z.infer<typeof updateContractorProfileSchema>;
