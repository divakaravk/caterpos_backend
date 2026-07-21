import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import * as NotificationController from './notification.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/logs', NotificationController.getLogs);
router.post('/send', requireCompanyAdmin, NotificationController.sendManual);

export default router;
