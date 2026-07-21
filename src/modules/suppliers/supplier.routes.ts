import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createSupplierSchema, updateSupplierSchema } from './supplier.schema';
import * as SupplierController from './supplier.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', SupplierController.listSuppliers);
router.post(
  '/',
  requireCompanyAdmin,
  validate(createSupplierSchema),
  SupplierController.createSupplier,
);
router.put(
  '/:id',
  requireCompanyAdmin,
  validate(updateSupplierSchema),
  SupplierController.updateSupplier,
);
router.patch('/:id/active', requireCompanyAdmin, SupplierController.toggleSupplierActive);

export default router;
