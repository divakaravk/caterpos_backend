"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateStatusSchema = exports.reviseOrderSchema = exports.createOrderSchema = void 0;
const zod_1 = require("zod");
const enums_1 = require("../../generated/prisma/enums");
// One dish on the session's plate ("oru elai"). Menu items no longer carry a
// price, so the client just names the dish — the session's per-plate rate is
// what's charged (rate x headCount), not any per-dish price. The server
// snapshots the name/foodType at order time (see order.service).
const sessionItemSchema = zod_1.z.object({
    menuItemId: zod_1.z.string().uuid(),
    notes: zod_1.z.string().optional().nullable(),
});
// One meal service = (date + slot + location + headcount) owning its own plate
// of dishes and a per-plate rate. Session total = perHeadRate x headCount.
const sessionSchema = zod_1.z.object({
    label: zod_1.z.string().optional().nullable(),
    eventType: zod_1.z.string().min(2),
    eventDate: zod_1.z.string().datetime(),
    slot: zod_1.z.enum(['MORNING', 'AFTERNOON', 'NIGHT']),
    serveTime: zod_1.z.string().optional().nullable(),
    headCount: zod_1.z.number().int().positive(),
    perHeadRate: zod_1.z.number().min(0).optional().default(0), // rate per plate/leaf
    addressId: zod_1.z.string().uuid().optional().nullable(),
    venueId: zod_1.z.string().uuid().optional().nullable(),
    items: zod_1.z.array(sessionItemSchema).min(1, 'Each session needs at least one item'),
});
// Optional advance payment captured at booking time → a verified Payment row.
const advanceSchema = zod_1.z.object({
    amount: zod_1.z.number().positive(),
    method: zod_1.z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE']),
    referenceNumber: zod_1.z.string().optional().nullable(),
    notes: zod_1.z.string().optional().nullable(),
});
exports.createOrderSchema = zod_1.z.object({
    customerId: zod_1.z.string().uuid(),
    eventTypes: zod_1.z.array(zod_1.z.string()).optional().default([]),
    notes: zod_1.z.string().optional().nullable(),
    taxPercent: zod_1.z.number().min(0).max(100).optional().default(0),
    serviceCharge: zod_1.z.number().min(0).optional().default(0),
    extraCharges: zod_1.z.number().min(0).optional().default(0),
    sessions: zod_1.z.array(sessionSchema).min(1, 'At least one session is required'),
    advance: advanceSchema.optional().nullable(),
});
// Editing an existing order re-sends the whole order (same shape as create) but
// never re-creates the advance payment — money already collected is preserved.
exports.reviseOrderSchema = exports.createOrderSchema.omit({ advance: true });
exports.updateStatusSchema = zod_1.z.object({
    status: zod_1.z.nativeEnum(enums_1.OrderStatus),
});
