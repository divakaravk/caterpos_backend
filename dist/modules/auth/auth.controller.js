"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendOtp = sendOtp;
exports.verifyOtp = verifyOtp;
exports.login = login;
exports.lookupByPhone = lookupByPhone;
exports.refreshToken = refreshToken;
exports.logout = logout;
exports.updateFcmToken = updateFcmToken;
const AuthService = __importStar(require("./auth.service"));
async function sendOtp(req, res, next) {
    try {
        const result = await AuthService.sendOtp(req.body.phone, req.body.companySlug);
        res.locals['message'] = 'OTP sent successfully';
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function verifyOtp(req, res, next) {
    try {
        const result = await AuthService.verifyOtpAndLogin(req.body.phone, req.body.otp, req.body.companySlug);
        res.locals['message'] = 'Login successful';
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function login(req, res, next) {
    try {
        const result = await AuthService.loginWithDevice(req.body.phone, req.body.companySlug, req.body.deviceId);
        res.locals['message'] = 'Login successful';
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function lookupByPhone(req, res, next) {
    try {
        const result = await AuthService.lookupByPhone(req.body.phone);
        res.locals['message'] = result.count === 0
            ? 'No company is linked to this number'
            : `Found ${result.count} compan${result.count === 1 ? 'y' : 'ies'} for this number`;
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function refreshToken(req, res, next) {
    try {
        const result = await AuthService.refreshAccessToken(req.body.refreshToken);
        res.locals['message'] = 'Token refreshed';
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function logout(_req, res) {
    res.locals['message'] = 'Logged out successfully';
    res.json({ loggedOut: true });
}
async function updateFcmToken(req, res, next) {
    try {
        await AuthService.updateFcmToken(req.user.staffId, req.body.fcmToken);
        res.locals['message'] = 'FCM token updated';
        res.json({ updated: true });
    }
    catch (err) {
        next(err);
    }
}
