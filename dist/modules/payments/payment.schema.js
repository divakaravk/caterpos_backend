"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPaymentSchema = void 0;
const zod_1 = require("zod");
const enums_1 = require("../../generated/prisma/enums");
exports.createPaymentSchema = zod_1.z.object({
    orderId: zod_1.z.string().uuid(),
    amount: zod_1.z.number().positive('Amount must be positive'),
    method: zod_1.z.nativeEnum(enums_1.PaymentMethod),
    paymentType: zod_1.z.nativeEnum(enums_1.PaymentType),
    referenceNumber: zod_1.z.string().optional().nullable(),
    chequeDate: zod_1.z.string().datetime().optional().nullable(),
    notes: zod_1.z.string().optional().nullable(),
});
