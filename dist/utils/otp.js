"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOtp = generateOtp;
exports.hashOtp = hashOtp;
exports.verifyOtp = verifyOtp;
exports.otpExpiresAt = otpExpiresAt;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}
async function hashOtp(otp) {
    return bcryptjs_1.default.hash(otp, 10);
}
async function verifyOtp(plain, hashed) {
    return bcryptjs_1.default.compare(plain, hashed);
}
function otpExpiresAt(minutes = 10) {
    return new Date(Date.now() + minutes * 60 * 1000);
}
