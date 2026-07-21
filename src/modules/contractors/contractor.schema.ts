import { z } from 'zod';

const workerSchema = z.object({
  name: z.string().min(1, 'Worker name is required'),
  phone: z.string().optional().nullable(),
  agreedAmount: z.coerce.number().min(0).optional().default(0),
});

// The head contractor for an order: a name, a primary phone, and an optional
// alternate phone, plus the crew of sub-workers under them.
export const upsertContractorSchema = z.object({
  profileId: z.string().uuid().optional().nullable(),
  contractorTypeId: z.string().uuid('Contractor type is required'),
  name: z.string().min(2, 'Contractor name must be at least 2 characters'),
  phone: z.string().min(4, 'Primary phone is required'),
  altPhone: z.string().optional().nullable(),
  workers: z.array(workerSchema).optional().default([]),
  agreedAmount: z.coerce.number().min(0).optional(),
});

/** Set or revise the agreed labour cost for an order's contractor. */
export const updateContractorSalarySchema = z.object({
  agreedAmount: z.coerce.number().min(0, 'Agreed amount must be 0 or more'),
  amountPaid: z.coerce.number().min(0).optional(),
  notes: z.string().max(500).optional().nullable(),
});

/** Record a payment toward the contractor's agreed amount. */
export const payContractorSchema = z.object({
  amountPaid: z.coerce.number().min(0).optional(),
  notes: z.string().max(500).optional().nullable(),
});

export type UpsertContractorInput = z.infer<typeof upsertContractorSchema>;
export type UpdateContractorSalaryInput = z.infer<typeof updateContractorSalarySchema>;
export type PayContractorInput = z.infer<typeof payContractorSchema>;
