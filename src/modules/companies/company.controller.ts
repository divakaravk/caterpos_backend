import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as CompanyService from './company.service';

export async function createCompany(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const company = await CompanyService.createCompany(req.body);
    res.status(201).json(company);
  } catch (err) { next(err); }
}

export async function registerCompany(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await CompanyService.registerCompany(req.body);
    res.locals['message'] = 'Company registered successfully. OTP sent to the owner.';
    res.status(201).json(result);
  } catch (err) { next(err); }
}

export async function completeOnboarding(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const company = await CompanyService.completeOnboarding(id);
    res.locals['message'] = 'Onboarding completed';
    res.json(company);
  } catch (err) { next(err); }
}

export async function listCompanies(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const companies = await CompanyService.listCompanies();
    res.json(companies);
  } catch (err) { next(err); }
}

export async function getCompanyBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const company = await CompanyService.getCompanyBySlug(req.params['slug'] as string);
    res.json({ id: company.id, name: company.name, slug: company.slug, logoUrl: company.logoUrl, isActive: company.isActive });
  } catch (err) { next(err); }
}

export async function getCompany(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    // Company owner can only view their own company
    if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const company = await CompanyService.getCompanyById(id);
    res.json(company);
  } catch (err) { next(err); }
}

export async function updateCompany(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const company = await CompanyService.updateCompany(id, req.body);
    res.json(company);
  } catch (err) { next(err); }
}

export async function setActive(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const company = await CompanyService.setCompanyActive(req.params['id'] as string, req.body.isActive);
    res.json(company);
  } catch (err) { next(err); }
}

export async function getStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const stats = await CompanyService.getCompanyStats(id);
    res.json(stats);
  } catch (err) { next(err); }
}
