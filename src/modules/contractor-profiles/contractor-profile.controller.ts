import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as ContractorProfileService from './contractor-profile.service';

export async function listContractorProfiles(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const contractorTypeId = req.query['contractorTypeId'] as string | undefined;
    const search = req.query['search'] as string | undefined;
    const includeInactive = req.query['includeInactive'] === 'true';
    const profiles = await ContractorProfileService.listContractorProfiles(
      req.user!.companyId,
      { contractorTypeId, search, includeInactive },
    );
    res.json(profiles);
  } catch (err) {
    next(err);
  }
}

export async function getContractorProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await ContractorProfileService.getContractorProfileById(
      req.user!.companyId,
      req.params['id'] as string,
    );
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function createContractorProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await ContractorProfileService.createContractorProfile(
      req.user!.companyId,
      req.body,
    );
    res.status(201).json(profile);
  } catch (err) {
    next(err);
  }
}

export async function updateContractorProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await ContractorProfileService.updateContractorProfile(
      req.user!.companyId,
      req.params['id'] as string,
      req.body,
    );
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function toggleContractorProfileActive(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await ContractorProfileService.toggleContractorProfileActive(
      req.user!.companyId,
      req.params['id'] as string,
    );
    res.json(profile);
  } catch (err) {
    next(err);
  }
}
