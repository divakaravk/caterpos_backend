import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requirePlatformAdmin } from '../../middleware/roleGuard';
import * as PlatformController from './platform.controller';

const router = Router();

router.use(authenticate, requirePlatformAdmin);

router.get('/companies', PlatformController.getAllCompanies);
router.get('/stats', PlatformController.getPlatformStats);
router.put('/companies/:id/plan', PlatformController.changePlan);

export default router;
