"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateContractorTypeSchema = exports.createContractorTypeSchema = void 0;
const zod_1 = require("zod");
exports.createContractorTypeSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name is required'),
    description: zod_1.z.string().optional().nullable(),
    sortOrder: zod_1.z.number().int().optional().default(0),
});
exports.updateContractorTypeSchema = exports.createContractorTypeSchema
    .partial()
    .extend({ isActive: zod_1.z.boolean().optional() });
