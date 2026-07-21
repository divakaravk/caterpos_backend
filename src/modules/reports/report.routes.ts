import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireRole } from '../../middleware/roleGuard';
import * as ReportController from './report.controller';

const router = Router();

router.use(authenticate, requireTenant, requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER', 'COMPANY_ADMIN', 'CATEGORY_OWNER'));

router.get('/dashboard', ReportController.getDashboard);
router.get('/sales', ReportController.getSalesReport);
router.get('/category-wise', ReportController.getCategoryReport);
router.get('/delivery', ReportController.getDeliveryReport);
router.get('/overall', ReportController.getOverallReport);

export default router;
