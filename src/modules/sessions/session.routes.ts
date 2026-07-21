import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { validate } from '../../middleware/validate';
import {
  updateSessionStatusSchema,
  assignSessionSchema,
  updateSessionSchema,
} from './session.schema';
import * as SessionController from './session.controller';

const router = Router();

router.use(authenticate, requireTenant);

// `/board` must be declared before `/:id` so it isn't captured as an id.
router.get('/board', SessionController.getBoard);
router.get('/:id', SessionController.getSession);
router.patch('/:id/status', validate(updateSessionStatusSchema), SessionController.updateStatus);
router.patch('/:id/assign', validate(assignSessionSchema), SessionController.assignStaff);
router.patch('/:id', validate(updateSessionSchema), SessionController.updateSession);

export default router;
