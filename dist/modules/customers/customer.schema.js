"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAddressSchema = exports.createAddressSchema = exports.updateCustomerSchema = exports.createCustomerSchema = void 0;
const zod_1 = require("zod");
exports.createCustomerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    phone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
    altPhone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number').optional().nullable(),
    contactName: zod_1.z.string().optional().nullable(),
    contactPhone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number').optional().nullable(),
    email: zod_1.z.string().email().optional().nullable(),
});
exports.updateCustomerSchema = exports.createCustomerSchema.partial();
exports.createAddressSchema = zod_1.z.object({
    label: zod_1.z.string().min(1, 'Label is required'),
    line1: zod_1.z.string().min(5, 'Address 1 is required'),
    line2: zod_1.z.string().optional().nullable(),
    city: zod_1.z.string().optional().nullable(),
    state: zod_1.z.string().optional().nullable(),
    landmark: zod_1.z.string().optional().nullable(),
    pincode: zod_1.z.string().optional().nullable(),
    mapsLink: zod_1.z.string().url().optional().nullable(),
    contactName: zod_1.z.string().optional().nullable(),
    contactPhone: zod_1.z.string().optional().nullable(),
    isDefault: zod_1.z.boolean().optional().default(false),
});
exports.updateAddressSchema = exports.createAddressSchema.partial();
