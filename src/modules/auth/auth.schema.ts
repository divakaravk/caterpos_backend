import { z } from 'zod';

export const sendOtpSchema = z.object({
  phone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
  companySlug: z.string().min(1, 'Company slug is required'),
});

export const verifyOtpSchema = z.object({
  phone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  companySlug: z.string().min(1, 'Company slug is required'),
});

export const lookupByPhoneSchema = z.object({
  phone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
});

// Phone-only, device-bound login (no OTP). deviceId is a stable per-install id
// captured by the app; the first device to log in claims the account.
export const loginSchema = z.object({
  phone: z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
  companySlug: z.string().min(1, 'Company slug is required'),
  deviceId: z.string().min(1, 'Device id is required').max(200),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const fcmTokenSchema = z.object({
  fcmToken: z.string().min(1),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
