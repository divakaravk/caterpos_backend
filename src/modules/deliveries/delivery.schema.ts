import { z } from 'zod';
import { DeliverySlot } from '../../generated/prisma/enums';

export const DELIVERY_SLOTS = {
  MORNING:   { label: 'Morning Tiffin',  start: '06:00', end: '10:00' },
  AFTERNOON: { label: 'Afternoon Lunch', start: '11:00', end: '14:00' },
  NIGHT:     { label: 'Night Dinner',    start: '18:00', end: '22:00' },
} as const;

export const createDeliverySchema = z.object({
  orderId: z.string().uuid(),
  slot: z.nativeEnum(DeliverySlot),
  deliveryDate: z.string().datetime(),
  addressId: z.string().uuid(),
  deliveryItems: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const updateDeliverySchema = createDeliverySchema.omit({ orderId: true }).partial();

export const assignStaffSchema = z.object({
  assignedStaffId: z.string().uuid(),
});

export const updateDeliveryStatusSchema = z.object({
  status: z.enum(['SCHEDULED', 'DISPATCHED', 'DELIVERED']),
});

export type CreateDeliveryInput = z.infer<typeof createDeliverySchema>;
