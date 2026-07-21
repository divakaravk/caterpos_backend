import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as SessionService from './session.service';

export async function getBoard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    // Delivery staff only see their own assigned sessions.
    const staffId = req.user!.role === 'DELIVERY_STAFF' ? req.user!.staffId : undefined;
    const board = await SessionService.getBoard(
      req.user!.companyId,
      req.query['date'] as string | undefined,
      staffId,
    );
    res.json(board);
  } catch (err) { next(err); }
}

export async function getSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await SessionService.getById(req.params['id'] as string, req.user!.companyId);
    res.json(session);
  } catch (err) { next(err); }
}

export async function updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await SessionService.updateStatus(
      req.params['id'] as string,
      req.user!.companyId,
      req.body.status,
    );
    res.json(session);
  } catch (err) { next(err); }
}

export async function assignStaff(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await SessionService.assignStaff(
      req.params['id'] as string,
      req.user!.companyId,
      req.body.assignedStaffId,
    );
    res.json(session);
  } catch (err) { next(err); }
}

export async function updateSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await SessionService.updateSession(
      req.params['id'] as string,
      req.user!.companyId,
      req.body,
    );
    res.json(session);
  } catch (err) { next(err); }
}
