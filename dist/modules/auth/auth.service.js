"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.lookupByPhone = lookupByPhone;
exports.loginWithDevice = loginWithDevice;
exports.sendOtp = sendOtp;
exports.verifyOtpAndLogin = verifyOtpAndLogin;
exports.refreshAccessToken = refreshAccessToken;
exports.updateFcmToken = updateFcmToken;
const database_1 = __importDefault(require("../../config/database"));
const otp_1 = require("../../utils/otp");
const jwt_1 = require("../../utils/jwt");
const sms_1 = require("../../config/sms");
// Higher cap in development so repeated testing doesn't get rate-limited.
const OTP_RATE_LIMIT = Number(process.env.OTP_RATE_LIMIT) ||
    (process.env.NODE_ENV === 'production' ? 5 : 50);
const OTP_WINDOW_MINUTES = 10;
async function resolveCompany(slug) {
    const company = await database_1.default.company.findUnique({ where: { slug } });
    if (!company) {
        const err = new Error('Company not found');
        err.status = 404;
        throw err;
    }
    if (!company.isActive) {
        const err = new Error('Company account is inactive');
        err.status = 403;
        throw err;
    }
    return company;
}
/**
 * Phone-first login lookup. Finds every active company this phone belongs to.
 * Drives the login screen: 0 → prompt to register, 1 → go straight to OTP,
 * 2+ → show a company picker.
 */
async function lookupByPhone(phone) {
    const staffRecords = await database_1.default.staff.findMany({
        where: { phone, isActive: true, company: { isActive: true } },
        include: { company: { select: { slug: true, name: true, logoUrl: true } } },
    });
    // De-dupe in case the same phone has multiple roles in one company.
    const bySlug = new Map();
    for (const s of staffRecords) {
        bySlug.set(s.company.slug, {
            slug: s.company.slug,
            name: s.company.name,
            logoUrl: s.company.logoUrl,
        });
    }
    const companies = [...bySlug.values()];
    return { count: companies.length, companies };
}
/**
 * Phone-only, device-bound login (no OTP).
 *
 * Security model: the first device to log in as a staff member claims the
 * account. Later logins must come from that same device; a different device is
 * rejected until an admin clears the binding (staff reset-device). This is what
 * makes a passwordless, OTP-less phone login safe.
 */
async function loginWithDevice(phone, companySlug, deviceId) {
    const company = await resolveCompany(companySlug);
    const staff = await database_1.default.staff.findFirst({ where: { phone, companyId: company.id } });
    if (!staff) {
        const err = new Error('Account not found. Contact your administrator.');
        err.status = 404;
        throw err;
    }
    if (!staff.isActive) {
        const err = new Error('Account is deactivated. Contact your administrator.');
        err.status = 403;
        throw err;
    }
    // Bind on first login; enforce the binding thereafter.
    if (!staff.deviceId) {
        await database_1.default.staff.update({ where: { id: staff.id }, data: { deviceId } });
    }
    else if (staff.deviceId !== deviceId) {
        const err = new Error('This account is registered on another device. Ask your admin to reset the device to log in here.');
        err.status = 403;
        throw err;
    }
    const payload = { staffId: staff.id, companyId: company.id, role: staff.role, phone: staff.phone, categoryId: staff.categoryId };
    // Shape matches the Flutter `AuthResponse`/`StaffUser` parser: key `user`,
    // with flat companyId/companyName/companyLogoUrl fields.
    return {
        accessToken: (0, jwt_1.signAccessToken)(payload),
        refreshToken: (0, jwt_1.signRefreshToken)(payload),
        user: {
            id: staff.id,
            name: staff.name,
            phone: staff.phone,
            role: staff.role,
            fcmToken: staff.fcmToken,
            categoryId: staff.categoryId,
            isActive: staff.isActive,
            companyId: company.id,
            companyName: company.name,
            companyLogoUrl: company.logoUrl,
        },
    };
}
async function sendOtp(phone, companySlug) {
    const company = await resolveCompany(companySlug);
    const windowStart = new Date(Date.now() - OTP_WINDOW_MINUTES * 60 * 1000);
    const recentCount = await database_1.default.otpCode.count({
        where: { phone, createdAt: { gte: windowStart } },
    });
    if (recentCount >= OTP_RATE_LIMIT) {
        const err = new Error(`Too many OTP requests. Try again after ${OTP_WINDOW_MINUTES} minutes.`);
        err.status = 429;
        throw err;
    }
    const staff = await database_1.default.staff.findFirst({ where: { phone, companyId: company.id } });
    const otp = (0, otp_1.generateOtp)();
    const hashed = await (0, otp_1.hashOtp)(otp);
    await database_1.default.otpCode.create({
        data: {
            phone,
            code: hashed,
            expiresAt: (0, otp_1.otpExpiresAt)(10),
            staffId: staff?.id,
        },
    });
    if ((0, sms_1.isSmsConfigured)()) {
        await sendSmsOtp(phone, otp);
        return { sent: true };
    }
    console.log(`[DEV OTP] Phone: ${phone}, OTP: ${otp}, Company: ${companySlug}`);
    return { sent: true, devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined };
}
async function sendSmsOtp(phone, otp) {
    const payload = {
        flow_id: sms_1.SMS_CONFIG.templateId,
        sender: sms_1.SMS_CONFIG.senderId,
        mobiles: phone.startsWith('+') ? phone.slice(1) : phone,
        VAR1: otp,
    };
    const resp = await fetch(`${sms_1.SMS_CONFIG.baseUrl}/flow/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authkey: sms_1.SMS_CONFIG.authKey },
        body: JSON.stringify(payload),
    });
    if (!resp.ok) {
        console.error('[SMS] Failed to send OTP:', await resp.text());
    }
}
async function verifyOtpAndLogin(phone, otp, companySlug) {
    const company = await resolveCompany(companySlug);
    const record = await database_1.default.otpCode.findFirst({
        where: { phone, used: false, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: 'desc' },
    });
    if (!record) {
        const err = new Error('OTP not found or expired');
        err.status = 400;
        throw err;
    }
    const valid = await (0, otp_1.verifyOtp)(otp, record.code);
    if (!valid) {
        const err = new Error('Invalid OTP');
        err.status = 400;
        throw err;
    }
    await database_1.default.otpCode.update({ where: { id: record.id }, data: { used: true } });
    const staff = await database_1.default.staff.findFirst({ where: { phone, companyId: company.id } });
    if (!staff) {
        const err = new Error('Staff account not found. Contact your administrator.');
        err.status = 404;
        throw err;
    }
    if (!staff.isActive) {
        const err = new Error('Account is deactivated');
        err.status = 403;
        throw err;
    }
    const payload = { staffId: staff.id, companyId: company.id, role: staff.role, phone: staff.phone, categoryId: staff.categoryId };
    // Shape matches the Flutter `AuthResponse`/`StaffUser` parser: key `user`,
    // with flat companyId/companyName/companyLogoUrl fields.
    return {
        accessToken: (0, jwt_1.signAccessToken)(payload),
        refreshToken: (0, jwt_1.signRefreshToken)(payload),
        user: {
            id: staff.id,
            name: staff.name,
            phone: staff.phone,
            role: staff.role,
            fcmToken: staff.fcmToken,
            categoryId: staff.categoryId,
            isActive: staff.isActive,
            companyId: company.id,
            companyName: company.name,
            companyLogoUrl: company.logoUrl,
        },
    };
}
async function refreshAccessToken(refreshToken) {
    try {
        const decoded = (0, jwt_1.verifyToken)(refreshToken);
        const staff = await database_1.default.staff.findUnique({ where: { id: decoded.staffId } });
        if (!staff || !staff.isActive) {
            const err = new Error('Invalid refresh token');
            err.status = 401;
            throw err;
        }
        const payload = { staffId: staff.id, companyId: staff.companyId, role: staff.role, phone: staff.phone, categoryId: staff.categoryId };
        return { accessToken: (0, jwt_1.signAccessToken)(payload) };
    }
    catch {
        const err = new Error('Invalid or expired refresh token');
        err.status = 401;
        throw err;
    }
}
async function updateFcmToken(staffId, fcmToken) {
    await database_1.default.staff.update({ where: { id: staffId }, data: { fcmToken } });
}
