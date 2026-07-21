import { z } from 'zod';

// Quantity is free text ("2 kg", "5 nos") because OCR output is irregular.
const itemSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  quantity: z.string().optional().nullable(),
  cost: z.number().nonnegative().optional().default(0),
});

export const createGroceryBillSchema = z.object({
  supplierId: z.string().uuid().optional().nullable(),
  vendorName: z.string().optional().nullable(),
  // OCR runs on the device; the original image is optional (stored only as
  // reference/proof when S3 is configured). Accepts raw base64 or a data URL.
  imageBase64: z.string().optional().nullable(),
  imageName: z.string().optional().nullable(),
  // The bill's printed grand total, read from the bill. When omitted the total
  // falls back to the sum of the line items.
  totalAmount: z.number().nonnegative().optional().nullable(),
  items: z.array(itemSchema).min(1, 'Add at least one item'),
});

export type CreateGroceryBillInput = z.infer<typeof createGroceryBillSchema>;
