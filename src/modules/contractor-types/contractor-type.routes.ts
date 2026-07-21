import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import {
  createContractorTypeSchema,
  updateContractorTypeSchema,
} from './contractor-type.schema';
import * as ContractorTypeController from './contractor-type.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', ContractorTypeController.listContractorTypes);
router.post(
  '/',
  requireCompanyAdmin,
  validate(createContractorTypeSchema),
  ContractorTypeController.createContractorType,
);
router.put(
  '/:id',
  requireCompanyAdmin,
  validate(updateContractorTypeSchema),
  ContractorTypeController.updateContractorType,
);
router.delete(
  '/:id',
  requireCompanyAdmin,
  ContractorTypeController.deleteContractorType,
);

export default router;
