"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WHATSAPP_FROM = void 0;
exports.getWhatsAppClient = getWhatsAppClient;
const twilio_1 = __importDefault(require("twilio"));
let twilioClient = null;
function getWhatsAppClient() {
    if (!twilioClient) {
        const sid = process.env.TWILIO_ACCOUNT_SID;
        const token = process.env.TWILIO_AUTH_TOKEN;
        if (!sid || !token || sid.startsWith('ACxxx')) {
            console.warn('[WhatsApp] Twilio credentials not configured — WhatsApp disabled');
            return null;
        }
        twilioClient = (0, twilio_1.default)(sid, token);
    }
    return twilioClient;
}
exports.WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
