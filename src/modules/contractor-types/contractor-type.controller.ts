import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as ContractorTypeService from './contractor-type.service';

export async function listContractorTypes(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const includeInactive = req.query['includeInactive'] === 'true';
    const types = await ContractorTypeService.listContractorTypes(
      req.user!.companyId,
      includeInactive,
    );
    res.json(types);
  } catch (err) {
    next(err);
  }
}

export async function createContractorType(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const type = await ContractorTypeService.createContractorType(
      req.user!.companyId,
      req.body,
    );
    res.status(201).json(type);
  } catch (err) {
    next(err);
  }
}

export async function updateContractorType(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const type = await ContractorTypeService.updateContractorType(
      req.user!.companyId,
      req.params['id'] as string,
      req.body,
    );
    res.json(type);
  } catch (err) {
    next(err);
  }
}

export async function deleteContractorType(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await ContractorTypeService.deleteContractorType(
      req.user!.companyId,
      req.params['id'] as string,
    );
    res.json({ message: 'Contractor type deactivated' });
  } catch (err) {
    next(err);
  }
}
