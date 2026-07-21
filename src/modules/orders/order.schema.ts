import { z } from 'zod';
import { OrderStatus } from '../../generated/prisma/enums';

// One dish on the session's plate ("oru elai"). Menu items no longer carry a
// price, so the client just names the dish — the session's per-plate rate is
// what's charged (rate x headCount), not any per-dish price. The server
// snapshots the name/foodType at order time (see order.service).
const sessionItemSchema = z.object({
  menuItemId: z.string().uuid(),
  notes: z.string().optional().nullable(),
});

// One meal service = (date + slot + location + headcount) owning its own plate
// of dishes and a per-plate rate. Session total = perHeadRate x headCount.
const sessionSchema = z.object({
  label: z.string().optional().nullable(),
  eventType: z.string().min(2),
  eventDate: z.string().datetime(),
  slot: z.enum(['MORNING', 'AFTERNOON', 'NIGHT']),
  serveTime: z.string().optional().nullable(),
  headCount: z.number().int().positive(),
  perHeadRate: z.number().min(0).optional().default(0), // rate per plate/leaf
  addressId: z.string().uuid().optional().nullable(),
  venueId: z.string().uuid().optional().nullable(),
  items: z.array(sessionItemSchema).min(1, 'Each session needs at least one item'),
});

// Optional advance payment captured at booking time → a verified Payment row.
const advanceSchema = z.object({
  amount: z.number().positive(),
  method: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE']),
  referenceNumber: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  eventTypes: z.array(z.string()).optional().default([]),
  notes: z.string().optional().nullable(),
  taxPercent: z.number().min(0).max(100).optional().default(0),
  serviceCharge: z.number().min(0).optional().default(0),
  extraCharges: z.number().min(0).optional().default(0),
  sessions: z.array(sessionSchema).min(1, 'At least one session is required'),
  advance: advanceSchema.optional().nullable(),
});

// Editing an existing order re-sends the whole order (same shape as create) but
// never re-creates the advance payment — money already collected is preserved.
export const reviseOrderSchema = createOrderSchema.omit({ advance: true });

export const updateStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type ReviseOrderInput = z.infer<typeof reviseOrderSchema>;
