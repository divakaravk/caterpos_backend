"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SMS_CONFIG = void 0;
exports.isSmsConfigured = isSmsConfigured;
exports.SMS_CONFIG = {
    authKey: process.env.MSG91_AUTH_KEY || '',
    senderId: process.env.MSG91_SENDER_ID || 'CATPOS',
    templateId: process.env.MSG91_TEMPLATE_ID || '',
    baseUrl: 'https://api.msg91.com/api/v5',
};
function isSmsConfigured() {
    return !!(exports.SMS_CONFIG.authKey && !exports.SMS_CONFIG.authKey.startsWith('xxx'));
}
