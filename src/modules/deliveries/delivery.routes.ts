import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin, requireRole } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createDeliverySchema, updateDeliverySchema, assignStaffSchema, updateDeliveryStatusSchema } from './delivery.schema';
import * as DeliveryController from './delivery.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/today', DeliveryController.getTodayDeliveries);
router.get('/', DeliveryController.listDeliveries);
router.post('/', requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER', 'COMPANY_ADMIN', 'KITCHEN_STAFF'), validate(createDeliverySchema), DeliveryController.createDelivery);
router.get('/:id', DeliveryController.getDelivery);
router.put('/:id', requireCompanyAdmin, validate(updateDeliverySchema), DeliveryController.updateDelivery);
router.patch('/:id/status', validate(updateDeliveryStatusSchema), DeliveryController.updateStatus);
router.patch('/:id/assign', requireCompanyAdmin, validate(assignStaffSchema), DeliveryController.assignStaff);

export default router;
