"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.availabilitySchema = exports.updateMenuItemSchema = exports.createMenuItemSchema = void 0;
const zod_1 = require("zod");
const enums_1 = require("../../generated/prisma/enums");
// Pricing removed: a menu item is a catalogue dish — name + food type +
// details, grouped by Veg / Non-Veg / Dessert. It carries no price of its own;
// money is a per-plate rate captured per session at order time.
exports.createMenuItemSchema = zod_1.z.object({
    categoryId: zod_1.z.string().uuid().optional().nullable(),
    name: zod_1.z.string().min(2, 'Name is required'),
    description: zod_1.z.string().optional().nullable(),
    foodType: zod_1.z.nativeEnum(enums_1.FoodType).optional().default('VEG'),
    isAvailable: zod_1.z.boolean().optional().default(true),
});
exports.updateMenuItemSchema = exports.createMenuItemSchema.partial();
exports.availabilitySchema = zod_1.z.object({
    isAvailable: zod_1.z.boolean(),
});
