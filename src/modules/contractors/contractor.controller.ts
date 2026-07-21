import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as ContractorService from './contractor.service';

export async function getContractor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const contractor = await ContractorService.getForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
    );
    res.json(contractor);
  } catch (err) { next(err); }
}

export async function upsertContractor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const contractor = await ContractorService.upsertForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
      req.body,
    );
    res.json(contractor);
  } catch (err) { next(err); }
}

export async function updateContractorSalary(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const contractor = await ContractorService.updateSalaryForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
      req.body,
    );
    res.json(contractor);
  } catch (err) { next(err); }
}

export async function payContractor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const contractor = await ContractorService.payContractorForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
      req.body,
    );
    res.json(contractor);
  } catch (err) { next(err); }
}

export async function deleteContractor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await ContractorService.deleteForOrder(
      req.params['orderId'] as string,
      req.user!.companyId,
    );
    res.json(result);
  } catch (err) { next(err); }
}
