import { z } from 'zod';
import { SessionStatus } from '../../generated/prisma/enums';

// Advance the operational pipeline. Allowed transitions + the DELIVERED→COMPLETED
// settlement gate are enforced in the service, not here.
export const updateSessionStatusSchema = z.object({
  status: z.nativeEnum(SessionStatus),
});

// Assign (or reassign) a staff member to a session.
export const assignSessionSchema = z.object({
  assignedStaffId: z.string().uuid(),
});

// Edit a still-SCHEDULED session. Every field optional (partial patch); the
// service rejects the edit once the session has moved past SCHEDULED.
export const updateSessionSchema = z.object({
  label: z.string().nullable().optional(),
  eventType: z.string().min(2).optional(),
  eventDate: z.string().datetime().optional(),
  slot: z.enum(['MORNING', 'AFTERNOON', 'NIGHT']).optional(),
  serveTime: z.string().nullable().optional(),
  headCount: z.number().int().positive().optional(),
  addressId: z.string().uuid().nullable().optional(),
  venueId: z.string().uuid().nullable().optional(),
});

export type UpdateSessionInput = z.infer<typeof updateSessionSchema>;
