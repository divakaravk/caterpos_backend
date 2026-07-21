import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as StaffService from './staff.service';

export async function listStaff(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const staff = await StaffService.listStaff(req.user!.companyId);
    res.json(staff);
  } catch (err) { next(err); }
}

export async function createStaff(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const staff = await StaffService.createStaff(req.user!.companyId, req.body, req.user!.staffId);
    res.status(201).json(staff);
  } catch (err) { next(err); }
}

export async function updateStaff(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const staff = await StaffService.updateStaff(
      req.user!.companyId,
      req.params['id'] as string,
      req.body,
      req.user!.staffId,
    );
    res.json(staff);
  } catch (err) { next(err); }
}

export async function setActive(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const staff = await StaffService.setStaffActive(req.user!.companyId, req.params['id'] as string, req.body.isActive);
    res.json(staff);
  } catch (err) { next(err); }
}

export async function resetDevice(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const staff = await StaffService.resetStaffDevice(req.user!.companyId, req.params['id'] as string);
    res.locals['message'] = 'Device reset. The user can now log in on a new device.';
    res.json(staff);
  } catch (err) { next(err); }
}
