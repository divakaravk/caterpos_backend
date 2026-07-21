import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as PaymentService from './payment.service';

export async function getPaymentsByOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await PaymentService.getPaymentsByOrder(req.user!.companyId, req.params['orderId'] as string);
    res.json(result);
  } catch (err) { next(err); }
}

export async function recordPayment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const payment = await PaymentService.recordPayment(req.user!.companyId, req.body);
    res.status(201).json(payment);
  } catch (err) { next(err); }
}

export async function verifyPayment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const payment = await PaymentService.verifyPayment(req.user!.companyId, req.params['id'] as string, req.user!.staffId);
    res.json(payment);
  } catch (err) { next(err); }
}

export async function getPendingPayments(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orders = await PaymentService.getPendingPayments(req.user!.companyId);
    res.json(orders);
  } catch (err) { next(err); }
}

export async function getPaymentReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dateFrom = req.query['dateFrom'] as string;
    const dateTo = req.query['dateTo'] as string;
    if (!dateFrom || !dateTo) { res.status(400).json({ error: 'dateFrom and dateTo are required' }); return; }
    const report = await PaymentService.getPaymentReport(req.user!.companyId, dateFrom, dateTo);
    res.json(report);
  } catch (err) { next(err); }
}
