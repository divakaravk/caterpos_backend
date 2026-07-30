"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCategorySchema = exports.createCategorySchema = void 0;
const zod_1 = require("zod");
exports.createCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name is required'),
    description: zod_1.z.string().optional().nullable(),
    sortOrder: zod_1.z.number().int().optional().default(0),
});
exports.updateCategorySchema = exports.createCategorySchema.partial();
