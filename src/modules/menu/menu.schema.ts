import { z } from 'zod';
import { FoodType } from '../../generated/prisma/enums';

// Pricing removed: a menu item is a catalogue dish — name + food type +
// details, grouped by Veg / Non-Veg / Dessert. It carries no price of its own;
// money is a per-plate rate captured per session at order time.
export const createMenuItemSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional().nullable(),
  foodType: z.nativeEnum(FoodType).optional().default('VEG'),
  isAvailable: z.boolean().optional().default(true),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();

export const availabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
