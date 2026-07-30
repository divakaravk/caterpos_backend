"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.payContractorSchema = exports.updateContractorSalarySchema = exports.upsertContractorSchema = void 0;
const zod_1 = require("zod");
const workerSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Worker name is required'),
    phone: zod_1.z.string().optional().nullable(),
    agreedAmount: zod_1.z.coerce.number().min(0).optional().default(0),
});
// The head contractor for an order: a name, a primary phone, and an optional
// alternate phone, plus the crew of sub-workers under them.
exports.upsertContractorSchema = zod_1.z.object({
    profileId: zod_1.z.string().uuid().optional().nullable(),
    contractorTypeId: zod_1.z.string().uuid('Contractor type is required'),
    name: zod_1.z.string().min(2, 'Contractor name must be at least 2 characters'),
    phone: zod_1.z.string().min(4, 'Primary phone is required'),
    altPhone: zod_1.z.string().optional().nullable(),
    workers: zod_1.z.array(workerSchema).optional().default([]),
    agreedAmount: zod_1.z.coerce.number().min(0).optional(),
});
/** Set or revise the agreed labour cost for an order's contractor. */
exports.updateContractorSalarySchema = zod_1.z.object({
    agreedAmount: zod_1.z.coerce.number().min(0, 'Agreed amount must be 0 or more'),
    amountPaid: zod_1.z.coerce.number().min(0).optional(),
    notes: zod_1.z.string().max(500).optional().nullable(),
});
/** Record a payment toward the contractor's agreed amount. */
exports.payContractorSchema = zod_1.z.object({
    amountPaid: zod_1.z.coerce.number().min(0).optional(),
    notes: zod_1.z.string().max(500).optional().nullable(),
});
