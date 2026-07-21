import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { updateSalarySchema, paySalarySchema } from './salary.service';
import * as SalaryController from './salary.controller';

const router = Router();

router.use(authenticate, requireTenant, requireCompanyAdmin);

// Payroll board for a month (defaults to the current month): ?year=&month=
router.get('/', SalaryController.listForMonth);
// Full salary history for one staff member
router.get('/staff/:staffId', SalaryController.listForStaff);
// Base-salary change log (audit trail of raises/cuts) for one staff member
router.get('/staff/:staffId/revisions', SalaryController.listRevisions);
// Manually accrue the current (or a given) month — idempotent
router.post('/run', SalaryController.run);
// Settle / adjust a single month's row
router.patch('/:id', validate(updateSalarySchema), SalaryController.update);
router.patch('/:id/pay', validate(paySalarySchema), SalaryController.pay);

export default router;
