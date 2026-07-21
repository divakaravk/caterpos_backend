import { z } from 'zod';
import { PaymentMethod, PaymentType } from '../../generated/prisma/enums';

export const createPaymentSchema = z.object({
  orderId: z.string().uuid(),
  amount: z.number().positive('Amount must be positive'),
  method: z.nativeEnum(PaymentMethod),
  paymentType: z.nativeEnum(PaymentType),
  referenceNumber: z.string().optional().nullable(),
  chequeDate: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
