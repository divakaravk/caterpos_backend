import { z } from 'zod';

export const createContractorProfileSchema = z.object({
  contractorTypeId: z.string().uuid('Contractor type is required'),
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(4, 'Phone is required'),
  altPhone: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const updateContractorProfileSchema = createContractorProfileSchema.partial();

export type CreateContractorProfileInput = z.infer<typeof createContractorProfileSchema>;
export type UpdateContractorProfileInput = z.infer<typeof updateContractorProfileSchema>;
