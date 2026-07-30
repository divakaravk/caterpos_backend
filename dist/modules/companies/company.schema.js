"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCompanySchema = exports.updateCompanySchema = exports.createCompanySchema = void 0;
const zod_1 = require("zod");
exports.createCompanySchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    slug: zod_1.z.string().regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
    phone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
    email: zod_1.z.string().email().optional(),
    address: zod_1.z.string().optional(),
    logoUrl: zod_1.z.string().url().optional(),
    gstin: zod_1.z.string().optional(),
    plan: zod_1.z.enum(['FREE', 'BASIC', 'PRO', 'ENTERPRISE']).default('FREE'),
    maxStaff: zod_1.z.number().int().min(1).default(10),
    maxOrdersPerMonth: zod_1.z.number().int().min(1).default(100),
    trialEndsAt: zod_1.z.string().datetime().optional(),
    subscriptionEndsAt: zod_1.z.string().datetime().optional(),
});
exports.updateCompanySchema = exports.createCompanySchema.partial().omit({ slug: true });
// Public self-service registration for a brand-new business + its first owner.
exports.registerCompanySchema = zod_1.z.object({
    companyName: zod_1.z.string().min(2, 'Company name is required'),
    ownerName: zod_1.z.string().min(2, 'Owner name is required'),
    ownerPhone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
    businessType: zod_1.z.enum(['CATERING', 'TIFFIN', 'SWEETS', 'MIXED']).default('CATERING'),
    city: zod_1.z.string().min(1).optional(),
});
