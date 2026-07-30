"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDeliveryStatusSchema = exports.assignStaffSchema = exports.updateDeliverySchema = exports.createDeliverySchema = exports.DELIVERY_SLOTS = void 0;
const zod_1 = require("zod");
const enums_1 = require("../../generated/prisma/enums");
exports.DELIVERY_SLOTS = {
    MORNING: { label: 'Morning Tiffin', start: '06:00', end: '10:00' },
    AFTERNOON: { label: 'Afternoon Lunch', start: '11:00', end: '14:00' },
    NIGHT: { label: 'Night Dinner', start: '18:00', end: '22:00' },
};
exports.createDeliverySchema = zod_1.z.object({
    orderId: zod_1.z.string().uuid(),
    slot: zod_1.z.nativeEnum(enums_1.DeliverySlot),
    deliveryDate: zod_1.z.string().datetime(),
    addressId: zod_1.z.string().uuid(),
    deliveryItems: zod_1.z.string().optional().nullable(),
    notes: zod_1.z.string().optional().nullable(),
});
exports.updateDeliverySchema = exports.createDeliverySchema.omit({ orderId: true }).partial();
exports.assignStaffSchema = zod_1.z.object({
    assignedStaffId: zod_1.z.string().uuid(),
});
exports.updateDeliveryStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['SCHEDULED', 'DISPATCHED', 'DELIVERED']),
});
