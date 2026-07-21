import { z } from 'zod';

export const createContractorTypeSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional().nullable(),
  sortOrder: z.number().int().optional().default(0),
});

export const updateContractorTypeSchema = createContractorTypeSchema
  .partial()
  .extend({ isActive: z.boolean().optional() });

export type CreateContractorTypeInput = z.infer<typeof createContractorTypeSchema>;
export type UpdateContractorTypeInput = z.infer<typeof updateContractorTypeSchema>;
