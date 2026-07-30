"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGroceryBillSchema = void 0;
const zod_1 = require("zod");
// Quantity is free text ("2 kg", "5 nos") because OCR output is irregular.
const itemSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Item name is required'),
    quantity: zod_1.z.string().optional().nullable(),
    cost: zod_1.z.number().nonnegative().optional().default(0),
});
exports.createGroceryBillSchema = zod_1.z.object({
    supplierId: zod_1.z.string().uuid().optional().nullable(),
    vendorName: zod_1.z.string().optional().nullable(),
    // OCR runs on the device; the original image is optional (stored only as
    // reference/proof when S3 is configured). Accepts raw base64 or a data URL.
    imageBase64: zod_1.z.string().optional().nullable(),
    imageName: zod_1.z.string().optional().nullable(),
    // The bill's printed grand total, read from the bill. When omitted the total
    // falls back to the sum of the line items.
    totalAmount: zod_1.z.number().nonnegative().optional().nullable(),
    items: zod_1.z.array(itemSchema).min(1, 'Add at least one item'),
});
