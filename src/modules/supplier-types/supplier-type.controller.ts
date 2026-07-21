import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as SupplierTypeService from './supplier-type.service';

export async function listSupplierTypes(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const includeInactive = req.query['includeInactive'] === 'true';
    const types = await SupplierTypeService.listSupplierTypes(
      req.user!.companyId,
      includeInactive,
    );
    res.json(types);
  } catch (err) {
    next(err);
  }
}

export async function createSupplierType(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const type = await SupplierTypeService.createSupplierType(
      req.user!.companyId,
      req.body,
    );
    res.status(201).json(type);
  } catch (err) {
    next(err);
  }
}

export async function updateSupplierType(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const type = await SupplierTypeService.updateSupplierType(
      req.user!.companyId,
      req.params['id'] as string,
      req.body,
    );
    res.json(type);
  } catch (err) {
    next(err);
  }
}

export async function deleteSupplierType(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await SupplierTypeService.deleteSupplierType(
      req.user!.companyId,
      req.params['id'] as string,
    );
    res.json({ message: 'Supplier type deactivated' });
  } catch (err) {
    next(err);
  }
}
