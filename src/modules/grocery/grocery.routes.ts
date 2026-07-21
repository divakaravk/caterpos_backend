import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { validate } from '../../middleware/validate';
import { createGroceryBillSchema } from './grocery.schema';
import * as GroceryController from './grocery.controller';

// Mounted under `/api/orders/:orderId/grocery` — mergeParams so `orderId` from
// the parent mount is visible here.
const router = Router({ mergeParams: true });

router.use(authenticate, requireTenant);

router.get('/', GroceryController.listBills);
router.get('/summary', GroceryController.costSummary);
router.post('/', validate(createGroceryBillSchema), GroceryController.createBill);
router.get('/:billId', GroceryController.getBill);
router.delete('/:billId', GroceryController.deleteBill);

export default router;
