import { Request, Response, NextFunction } from 'express';
import * as AuthService from './auth.service';
import { AuthRequest } from '../../middleware/auth';

export async function sendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.sendOtp(req.body.phone, req.body.companySlug);
    res.locals['message'] = 'OTP sent successfully';
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.verifyOtpAndLogin(req.body.phone, req.body.otp, req.body.companySlug);
    res.locals['message'] = 'Login successful';
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.loginWithDevice(req.body.phone, req.body.companySlug, req.body.deviceId);
    res.locals['message'] = 'Login successful';
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function lookupByPhone(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.lookupByPhone(req.body.phone);
    res.locals['message'] = result.count === 0
      ? 'No company is linked to this number'
      : `Found ${result.count} compan${result.count === 1 ? 'y' : 'ies'} for this number`;
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.refreshAccessToken(req.body.refreshToken);
    res.locals['message'] = 'Token refreshed';
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.locals['message'] = 'Logged out successfully';
  res.json({ loggedOut: true });
}

export async function updateFcmToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await AuthService.updateFcmToken(req.user!.staffId, req.body.fcmToken);
    res.locals['message'] = 'FCM token updated';
    res.json({ updated: true });
  } catch (err) {
    next(err);
  }
}
