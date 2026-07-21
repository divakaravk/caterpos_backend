import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createStaffSchema, updateStaffSchema } from './staff.service';
import * as StaffController from './staff.controller';
import { z } from 'zod';

const router = Router();

router.use(authenticate, requireTenant, requireCompanyAdmin);

router.get('/', StaffController.listStaff);
router.post('/', validate(createStaffSchema), StaffController.createStaff);
router.put('/:id', validate(updateStaffSchema), StaffController.updateStaff);
router.patch('/:id/active', validate(z.object({ isActive: z.boolean() })), StaffController.setActive);
router.patch('/:id/reset-device', StaffController.resetDevice);

export default router;
