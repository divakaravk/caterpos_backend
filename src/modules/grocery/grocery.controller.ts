import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as GroceryService from './grocery.service';

export async function listBills(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bills = await GroceryService.listForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
    );
    res.json(bills);
  } catch (err) { next(err); }
}

export async function createBill(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bill = await GroceryService.createForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
      req.body,
    );
    res.status(201).json(bill);
  } catch (err) { next(err); }
}

export async function getBill(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bill = await GroceryService.getBill(
      req.params['orderId'] as string,
      req.user!.companyId,
      req.params['billId'] as string,
    );
    res.json(bill);
  } catch (err) { next(err); }
}

export async function costSummary(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const summary = await GroceryService.costSummaryForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
    );
    res.json(summary);
  } catch (err) { next(err); }
}

export async function deleteBill(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await GroceryService.deleteBill(
      req.params['orderId'] as string,
      req.user!.companyId,
      req.params['billId'] as string,
    );
    res.json(result);
  } catch (err) { next(err); }
}
