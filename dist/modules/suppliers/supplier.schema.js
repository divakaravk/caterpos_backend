"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSupplierSchema = exports.createSupplierSchema = void 0;
const zod_1 = require("zod");
const workerSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Worker name is required'),
    phone: zod_1.z.string().optional().nullable(),
});
exports.createSupplierSchema = zod_1.z.object({
    supplierTypeId: zod_1.z.string().uuid('Supplier type is required'),
    name: zod_1.z.string().min(2, 'Name is required'),
    phone: zod_1.z.string().optional().nullable(),
    address: zod_1.z.string().optional().nullable(),
    isActive: zod_1.z.boolean().optional().default(true),
    workers: zod_1.z.array(workerSchema).optional().default([]),
});
exports.updateSupplierSchema = exports.createSupplierSchema.partial().extend({
    workers: zod_1.z.array(workerSchema).optional(),
});
