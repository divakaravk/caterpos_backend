"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateContractorProfileSchema = exports.createContractorProfileSchema = void 0;
const zod_1 = require("zod");
const workerSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Worker name is required'),
    phone: zod_1.z.string().optional().nullable(),
});
exports.createContractorProfileSchema = zod_1.z.object({
    contractorTypeId: zod_1.z.string().uuid('Contractor type is required'),
    name: zod_1.z.string().min(2, 'Name is required'),
    phone: zod_1.z.string().min(4, 'Phone is required'),
    altPhone: zod_1.z.string().optional().nullable(),
    isActive: zod_1.z.boolean().optional().default(true),
    workers: zod_1.z.array(workerSchema).optional().default([]),
});
exports.updateContractorProfileSchema = exports.createContractorProfileSchema
    .partial()
    .extend({
    workers: zod_1.z.array(workerSchema).optional(),
});
