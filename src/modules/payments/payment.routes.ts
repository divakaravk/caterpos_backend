import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createPaymentSchema } from './payment.schema';
import * as PaymentController from './payment.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/pending', PaymentController.getPendingPayments);
router.get('/report', PaymentController.getPaymentReport);
router.get('/order/:orderId', PaymentController.getPaymentsByOrder);
router.post('/', validate(createPaymentSchema), PaymentController.recordPayment);
router.put('/:id/verify', requireCompanyAdmin, PaymentController.verifyPayment);

export default router;
