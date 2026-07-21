import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requirePlatformAdmin, requireCompanyOwner } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createCompanySchema, updateCompanySchema, registerCompanySchema } from './company.schema';
import { z } from 'zod';
import * as CompanyController from './company.controller';

const router = Router();

// Public — self-service registration for a brand-new business + first owner
router.post('/register', validate(registerCompanySchema), CompanyController.registerCompany);

// Public — used before login to resolve slug → company name
router.get('/slug/:slug', CompanyController.getCompanyBySlug);

// Authenticated routes
router.post('/', authenticate, requirePlatformAdmin, validate(createCompanySchema), CompanyController.createCompany);
router.get('/', authenticate, requirePlatformAdmin, CompanyController.listCompanies);
router.get('/:id', authenticate, CompanyController.getCompany);
router.put('/:id', authenticate, requireCompanyOwner, validate(updateCompanySchema), CompanyController.updateCompany);
router.patch('/:id/onboarding-complete', authenticate, requireCompanyOwner, CompanyController.completeOnboarding);
router.patch('/:id/active', authenticate, requirePlatformAdmin, validate(z.object({ isActive: z.boolean() })), CompanyController.setActive);
router.get('/:id/stats', authenticate, CompanyController.getStats);

export default router;
