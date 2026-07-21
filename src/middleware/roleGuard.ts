import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthenticated' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: `Access denied. Required role: ${roles.join(' or ')}` });
      return;
    }
    next();
  };
}

export function requirePlatformAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  requireRole('PLATFORM_ADMIN')(req, res, next);
}

export function requireCompanyOwner(req: AuthRequest, res: Response, next: NextFunction): void {
  requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER')(req, res, next);
}

export function requireCompanyAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER', 'COMPANY_ADMIN')(req, res, next);
}

export function requireSuperAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  requireCompanyAdmin(req, res, next);
}
