"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fcmTokenSchema = exports.refreshTokenSchema = exports.loginSchema = exports.lookupByPhoneSchema = exports.verifyOtpSchema = exports.sendOtpSchema = void 0;
const zod_1 = require("zod");
exports.sendOtpSchema = zod_1.z.object({
    phone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
    companySlug: zod_1.z.string().min(1, 'Company slug is required'),
});
exports.verifyOtpSchema = zod_1.z.object({
    phone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
    otp: zod_1.z.string().length(6, 'OTP must be 6 digits'),
    companySlug: zod_1.z.string().min(1, 'Company slug is required'),
});
exports.lookupByPhoneSchema = zod_1.z.object({
    phone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
});
// Phone-only, device-bound login (no OTP). deviceId is a stable per-install id
// captured by the app; the first device to log in claims the account.
exports.loginSchema = zod_1.z.object({
    phone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/, 'Invalid phone number'),
    companySlug: zod_1.z.string().min(1, 'Company slug is required'),
    deviceId: zod_1.z.string().min(1, 'Device id is required').max(200),
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1),
});
exports.fcmTokenSchema = zod_1.z.object({
    fcmToken: zod_1.z.string().min(1),
});
