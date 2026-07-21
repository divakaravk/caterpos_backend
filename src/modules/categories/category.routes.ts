import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { requireCompanyAdmin } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createCategorySchema, updateCategorySchema } from './category.schema';
import * as CategoryController from './category.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', CategoryController.listCategories);
router.post('/', requireCompanyAdmin, validate(createCategorySchema), CategoryController.createCategory);
router.put('/:id', requireCompanyAdmin, validate(updateCategorySchema), CategoryController.updateCategory);
router.delete('/:id', requireCompanyAdmin, CategoryController.deleteCategory);

export default router;
