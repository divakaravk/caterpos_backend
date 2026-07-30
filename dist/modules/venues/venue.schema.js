"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateVenueSchema = exports.createVenueSchema = void 0;
const zod_1 = require("zod");
exports.createVenueSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Venue name must be at least 2 characters'),
    fullAddress: zod_1.z.string().optional().nullable(),
    city: zod_1.z.string().optional().nullable(),
    state: zod_1.z.string().optional().nullable(),
    pincode: zod_1.z.string().optional().nullable(),
    landmark: zod_1.z.string().optional().nullable(),
    mapsLink: zod_1.z.string().optional().nullable(),
    isActive: zod_1.z.boolean().optional().default(true),
});
exports.updateVenueSchema = exports.createVenueSchema.partial();
