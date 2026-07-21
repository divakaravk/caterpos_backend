import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { validate } from '../../middleware/validate';
import {
  payContractorSchema,
  updateContractorSalarySchema,
  upsertContractorSchema,
} from './contractor.schema';
import * as ContractorController from './contractor.controller';

// Mounted under `/api/orders/:orderId/contractor` — mergeParams so `orderId`
// from the parent mount is visible here.
const router = Router({ mergeParams: true });

router.use(authenticate, requireTenant);

router.get('/', ContractorController.getContractor);
router.put('/', validate(upsertContractorSchema), ContractorController.upsertContractor);
router.patch(
  '/salary',
  validate(updateContractorSalarySchema),
  ContractorController.updateContractorSalary,
);
router.patch('/pay', validate(payContractorSchema), ContractorController.payContractor);
router.delete('/', ContractorController.deleteContractor);

export default router;
