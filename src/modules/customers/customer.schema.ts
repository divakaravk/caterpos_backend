import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
  altPhone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number').optional().nullable(),
  contactName: z.string().optional().nullable(),
  contactPhone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number').optional().nullable(),
  email: z.string().email().optional().nullable(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const createAddressSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  line1: z.string().min(5, 'Address 1 is required'),
  line2: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  landmark: z.string().optional().nullable(),
  pincode: z.string().optional().nullable(),
  mapsLink: z.string().url().optional().nullable(),
  contactName: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
  isDefault: z.boolean().optional().default(false),
});

export const updateAddressSchema = createAddressSchema.partial();

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type CreateAddressInput = z.infer<typeof createAddressSchema>;
