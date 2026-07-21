import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as ReportService from './report.service';

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const summary = await ReportService.getDashboardSummary(req.user!.companyId);
    res.json(summary);
  } catch (err) { next(err); }
}

export async function getSalesReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    // Mobile sends `from`/`to`; accept `dateFrom`/`dateTo` too for compatibility.
    const dateFrom = (req.query['from'] ?? req.query['dateFrom']) as string;
    const dateTo = (req.query['to'] ?? req.query['dateTo']) as string;
    if (!dateFrom || !dateTo) { res.status(400).json({ error: 'from and to dates are required' }); return; }
    const report = await ReportService.getSalesReport(req.user!.companyId, dateFrom, dateTo);
    res.json(report);
  } catch (err) { next(err); }
}

export async function getCategoryReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    // Mobile sends `from`/`to`; accept `dateFrom`/`dateTo` too for compatibility.
    const dateFrom = (req.query['from'] ?? req.query['dateFrom']) as string;
    const dateTo = (req.query['to'] ?? req.query['dateTo']) as string;
    if (!dateFrom || !dateTo) { res.status(400).json({ error: 'from and to dates are required' }); return; }
    const report = await ReportService.getCategoryReport(req.user!.companyId, dateFrom, dateTo);
    res.json(report);
  } catch (err) { next(err); }
}

export async function getDeliveryReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    // Mobile sends `from`/`to`; accept `dateFrom`/`dateTo` too for compatibility.
    const dateFrom = (req.query['from'] ?? req.query['dateFrom']) as string;
    const dateTo = (req.query['to'] ?? req.query['dateTo']) as string;
    if (!dateFrom || !dateTo) { res.status(400).json({ error: 'from and to dates are required' }); return; }
    const report = await ReportService.getDeliveryReport(req.user!.companyId, dateFrom, dateTo);
    res.json(report);
  } catch (err) { next(err); }
}

export async function getOverallReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dateFrom = (req.query['from'] ?? req.query['dateFrom']) as string | undefined;
    const dateTo = (req.query['to'] ?? req.query['dateTo']) as string | undefined;
    // Both optional — omit for all-time; if one is sent, both are required.
    if ((dateFrom && !dateTo) || (!dateFrom && dateTo)) {
      res.status(400).json({ error: 'Provide both from and to dates, or neither' });
      return;
    }
    const report = await ReportService.getOverallReport(
      req.user!.companyId,
      dateFrom,
      dateTo,
    );
    res.json(report);
  } catch (err) { next(err); }
}
