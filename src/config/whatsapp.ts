import twilio from 'twilio';

let twilioClient: ReturnType<typeof twilio> | null = null;

export function getWhatsAppClient() {
  if (!twilioClient) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;

    if (!sid || !token || sid.startsWith('ACxxx')) {
      console.warn('[WhatsApp] Twilio credentials not configured — WhatsApp disabled');
      return null;
    }
    twilioClient = twilio(sid, token);
  }
  return twilioClient;
}

export const WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
