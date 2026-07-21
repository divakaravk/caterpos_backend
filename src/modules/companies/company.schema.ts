import { z } from 'zod';

export const createCompanySchema = z.object({
  name: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  phone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
  email: z.string().email().optional(),
  address: z.string().optional(),
  logoUrl: z.string().url().optional(),
  gstin: z.string().optional(),
  plan: z.enum(['FREE', 'BASIC', 'PRO', 'ENTERPRISE']).default('FREE'),
  maxStaff: z.number().int().min(1).default(10),
  maxOrdersPerMonth: z.number().int().min(1).default(100),
  trialEndsAt: z.string().datetime().optional(),
  subscriptionEndsAt: z.string().datetime().optional(),
});

export const updateCompanySchema = createCompanySchema.partial().omit({ slug: true });

// Public self-service registration for a brand-new business + its first owner.
export const registerCompanySchema = z.object({
  companyName: z.string().min(2, 'Company name is required'),
  ownerName: z.string().min(2, 'Owner name is required'),
  ownerPhone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
  businessType: z.enum(['CATERING', 'TIFFIN', 'SWEETS', 'MIXED']).default('CATERING'),
  city: z.string().min(1).optional(),
});

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type RegisterCompanyInput = z.infer<typeof registerCompanySchema>;
