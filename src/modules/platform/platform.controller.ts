import { Request, Response, NextFunction } from 'express';
import * as PlatformService from './platform.service';
import { PlanType } from '../../generated/prisma/enums';

export async function getAllCompanies(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const companies = await PlatformService.getAllCompaniesWithStats();
    res.json(companies);
  } catch (err) { next(err); }
}

export async function getPlatformStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stats = await PlatformService.getPlatformStats();
    res.json(stats);
  } catch (err) { next(err); }
}

export async function changePlan(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { plan } = req.body;
    if (!Object.values(PlanType).includes(plan)) {
      res.status(400).json({ error: `Invalid plan. Must be one of: ${Object.values(PlanType).join(', ')}` });
      return;
    }
    const company = await PlatformService.changePlan(req.params['id'] as string, plan);
    res.json(company);
  } catch (err) { next(err); }
}
