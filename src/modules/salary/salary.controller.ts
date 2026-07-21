import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as SalaryService from './salary.service';

export async function listForStaff(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await SalaryService.listSalaryForStaff(
      req.user!.companyId,
      req.params['staffId'] as string,
    );
    res.json(rows);
  } catch (err) { next(err); }
}

export async function listRevisions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await SalaryService.listSalaryRevisions(
      req.user!.companyId,
      req.params['staffId'] as string,
    );
    res.json(rows);
  } catch (err) { next(err); }
}

export async function listForMonth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const now = new Date();
    const year = Number(req.query['year']) || now.getFullYear();
    const month = Number(req.query['month']) || now.getMonth() + 1;
    const rows = await SalaryService.listSalaryForMonth(req.user!.companyId, year, month);
    res.json(rows);
  } catch (err) { next(err); }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const row = await SalaryService.updateSalary(
      req.user!.companyId,
      req.params['id'] as string,
      req.body,
    );
    res.json(row);
  } catch (err) { next(err); }
}

export async function pay(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const row = await SalaryService.paySalary(
      req.user!.companyId,
      req.params['id'] as string,
      req.body,
    );
    res.locals['message'] = 'Salary marked paid';
    res.json(row);
  } catch (err) { next(err); }
}

/**
 * Manually trigger the monthly accrual for the current month (or a given
 * year/month). Useful for the very first month, or to backfill after adding a
 * staff member. Idempotent — safe to hit repeatedly.
 */
export async function run(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const now = new Date();
    const year = Number(req.body?.year) || now.getFullYear();
    const month = Number(req.body?.month) || now.getMonth() + 1;
    const created = await SalaryService.accrueMonthlySalaries(year, month);
    res.locals['message'] = `Accrued ${created} salary record(s) for ${month}/${year}`;
    res.json({ year, month, created });
  } catch (err) { next(err); }
}
