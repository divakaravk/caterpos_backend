"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSessionSchema = exports.assignSessionSchema = exports.updateSessionStatusSchema = void 0;
const zod_1 = require("zod");
const enums_1 = require("../../generated/prisma/enums");
// Advance the operational pipeline. Allowed transitions + the DELIVERED→COMPLETED
// settlement gate are enforced in the service, not here.
exports.updateSessionStatusSchema = zod_1.z.object({
    status: zod_1.z.nativeEnum(enums_1.SessionStatus),
});
// Assign (or reassign) a staff member to a session.
exports.assignSessionSchema = zod_1.z.object({
    assignedStaffId: zod_1.z.string().uuid(),
});
// Edit a still-SCHEDULED session. Every field optional (partial patch); the
// service rejects the edit once the session has moved past SCHEDULED.
exports.updateSessionSchema = zod_1.z.object({
    label: zod_1.z.string().nullable().optional(),
    eventType: zod_1.z.string().min(2).optional(),
    eventDate: zod_1.z.string().datetime().optional(),
    slot: zod_1.z.enum(['MORNING', 'AFTERNOON', 'NIGHT']).optional(),
    serveTime: zod_1.z.string().nullable().optional(),
    headCount: zod_1.z.number().int().positive().optional(),
    addressId: zod_1.z.string().uuid().nullable().optional(),
    venueId: zod_1.z.string().uuid().nullable().optional(),
});
