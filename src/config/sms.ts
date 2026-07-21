export const SMS_CONFIG = {
  authKey: process.env.MSG91_AUTH_KEY || '',
  senderId: process.env.MSG91_SENDER_ID || 'CATPOS',
  templateId: process.env.MSG91_TEMPLATE_ID || '',
  baseUrl: 'https://api.msg91.com/api/v5',
};

export function isSmsConfigured(): boolean {
  return !!(SMS_CONFIG.authKey && !SMS_CONFIG.authKey.startsWith('xxx'));
}
