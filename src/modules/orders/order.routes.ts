import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { validate } from '../../middleware/validate';
import { createOrderSchema, reviseOrderSchema, updateStatusSchema } from './order.schema';
import * as OrderController from './order.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', OrderController.listOrders);
router.post('/', validate(createOrderSchema), OrderController.createOrder);
router.get('/:id', OrderController.getOrder);
// Full re-edit of a draft/confirmed order from the wizard (sessions + dishes).
router.put('/:id', validate(reviseOrderSchema), OrderController.reviseOrder);
router.patch('/:id/status', validate(updateStatusSchema), OrderController.updateStatus);
router.post('/:id/confirm', OrderController.confirmOrder);
router.post('/:id/cancel', OrderController.cancelOrder);
router.post('/:id/complete', OrderController.completeOrder);

export default router;
