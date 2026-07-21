import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import {
  createContractorProfileSchema,
  updateContractorProfileSchema,
} from './contractor-profile.schema';
import * as ContractorProfileController from './contractor-profile.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', ContractorProfileController.listContractorProfiles);
router.get('/:id', ContractorProfileController.getContractorProfile);
router.post(
  '/',
  requireCompanyAdmin,
  validate(createContractorProfileSchema),
  ContractorProfileController.createContractorProfile,
);
router.put(
  '/:id',
  requireCompanyAdmin,
  validate(updateContractorProfileSchema),
  ContractorProfileController.updateContractorProfile,
);
router.patch(
  '/:id/active',
  requireCompanyAdmin,
  ContractorProfileController.toggleContractorProfileActive,
);

export default router;
