import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as SupplierService from './supplier.service';

export async function listSuppliers(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const supplierTypeId = req.query['supplierTypeId'] as string | undefined;
    const search = req.query['search'] as string | undefined;
    const includeInactive = req.query['includeInactive'] === 'true';
    const suppliers = await SupplierService.listSuppliers(req.user!.companyId, {
      supplierTypeId,
      search,
      includeInactive,
    });
    res.json(suppliers);
  } catch (err) {
    next(err);
  }
}

export async function createSupplier(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const supplier = await SupplierService.createSupplier(
      req.user!.companyId,
      req.body,
    );
    res.status(201).json(supplier);
  } catch (err) {
    next(err);
  }
}

export async function updateSupplier(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const supplier = await SupplierService.updateSupplier(
      req.user!.companyId,
      req.params['id'] as string,
      req.body,
    );
    res.json(supplier);
  } catch (err) {
    next(err);
  }
}

export async function toggleSupplierActive(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const supplier = await SupplierService.toggleSupplierActive(
      req.user!.companyId,
      req.params['id'] as string,
    );
    res.json(supplier);
  } catch (err) {
    next(err);
  }
}
