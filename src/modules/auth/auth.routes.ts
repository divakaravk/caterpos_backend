import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import { sendOtpSchema, verifyOtpSchema, refreshTokenSchema, fcmTokenSchema, lookupByPhoneSchema, loginSchema } from './auth.schema';
import * as AuthController from './auth.controller';

const router = Router();

router.post('/lookup-by-phone', validate(lookupByPhoneSchema), AuthController.lookupByPhone);
router.post('/login', validate(loginSchema), AuthController.login);
// Legacy OTP endpoints kept for backward compatibility; the app now uses /login.
router.post('/send-otp', validate(sendOtpSchema), AuthController.sendOtp);
router.post('/verify-otp', validate(verifyOtpSchema), AuthController.verifyOtp);
router.post('/refresh-token', validate(refreshTokenSchema), AuthController.refreshToken);
router.post('/logout', authenticate, AuthController.logout);
router.put('/fcm-token', authenticate, validate(fcmTokenSchema), AuthController.updateFcmToken);

export default router;
