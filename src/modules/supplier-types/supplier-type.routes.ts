import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import {
  createSupplierTypeSchema,
  updateSupplierTypeSchema,
} from './supplier-type.schema';
import * as SupplierTypeController from './supplier-type.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', SupplierTypeController.listSupplierTypes);
router.post(
  '/',
  requireCompanyAdmin,
  validate(createSupplierTypeSchema),
  SupplierTypeController.createSupplierType,
);
router.put(
  '/:id',
  requireCompanyAdmin,
  validate(updateSupplierTypeSchema),
  SupplierTypeController.updateSupplierType,
);
router.delete('/:id', requireCompanyAdmin, SupplierTypeController.deleteSupplierType);

export default router;
