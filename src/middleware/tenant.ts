import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export function requireTenant(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.user?.companyId) {
    res.status(403).json({ error: 'No company context. This endpoint requires a company-scoped login.' });
    return;
  }
  next();
}
