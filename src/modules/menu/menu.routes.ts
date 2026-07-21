import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin, requireRole } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createMenuItemSchema, updateMenuItemSchema, availabilitySchema } from './menu.schema';
import * as MenuController from './menu.controller';

const router = Router();

router.use(authenticate, requireTenant);

const canManageMenuItems = requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER', 'COMPANY_ADMIN', 'CATEGORY_OWNER');

router.get('/', MenuController.listMenuItems);
router.post('/', canManageMenuItems, validate(createMenuItemSchema), MenuController.createMenuItem);
router.get('/:id', MenuController.getMenuItem);
router.put('/:id', canManageMenuItems, validate(updateMenuItemSchema), MenuController.updateMenuItem);
router.delete('/:id', requireCompanyAdmin, MenuController.deleteMenuItem);
router.patch(
  '/:id/availability',
  requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER', 'COMPANY_ADMIN', 'CATEGORY_OWNER'),
  validate(availabilitySchema),
  MenuController.toggleAvailability
);

export default router;
