import db from '../../config/database';
import { messaging } from '../../config/firebase';
import { getWhatsAppClient, WHATSAPP_FROM } from '../../config/whatsapp';
import { SMS_CONFIG, isSmsConfigured } from '../../config/sms';
import { TEMPLATES, TemplateKey, renderTemplate } from './notification.templates';

export { TEMPLATES };

interface NotifyOptions {
  companyId: string;
  orderId?: string;
  type: 'push' | 'whatsapp' | 'sms' | 'all';
  templateKey: TemplateKey;
  vars: Record<string, string>;
  fcmToken?: string;
  phone?: string;
}

export async function sendNotification(opts: NotifyOptions): Promise<void> {
  const rendered = renderTemplate(opts.templateKey, opts.vars);
  const promises: Promise<void>[] = [];

  if ((opts.type === 'push' || opts.type === 'all') && opts.fcmToken) {
    promises.push(sendPush(opts.companyId, opts.fcmToken, rendered.pushTitle, rendered.pushBody, opts.orderId));
  }

  if ((opts.type === 'whatsapp' || opts.type === 'all') && opts.phone) {
    promises.push(sendWhatsApp(opts.companyId, opts.phone, rendered.whatsappMessage, opts.orderId, opts.templateKey));
  }

  if ((opts.type === 'sms' || opts.type === 'all') && opts.phone) {
    promises.push(sendSms(opts.companyId, opts.phone, rendered.smsMessage, opts.orderId, opts.templateKey));
  }

  await Promise.allSettled(promises);
}

async function sendPush(companyId: string, fcmToken: string, title: string, body: string, orderId?: string): Promise<void> {
  const fcm = messaging();
  if (!fcm) {
    await logNotification(companyId, orderId, 'push', fcmToken, 'push', body, 'skipped_no_config');
    return;
  }

  try {
    await fcm.send({ token: fcmToken, notification: { title, body }, data: orderId ? { orderId } : {} });
    await logNotification(companyId, orderId, 'push', fcmToken, 'push', body, 'sent');
  } catch (err) {
    console.error('[FCM] Failed to send push:', err);
    await logNotification(companyId, orderId, 'push', fcmToken, 'push', body, 'failed');
  }
}

async function sendWhatsApp(companyId: string, phone: string, message: string, orderId?: string, template?: string): Promise<void> {
  const client = getWhatsAppClient();
  const formattedPhone = phone.startsWith('+') ? `whatsapp:${phone}` : `whatsapp:+91${phone}`;

  if (!client) {
    await logNotification(companyId, orderId, 'whatsapp', phone, template || 'whatsapp', message, 'skipped_no_config');
    return;
  }

  try {
    await client.messages.create({ from: WHATSAPP_FROM, to: formattedPhone, body: message });
    await logNotification(companyId, orderId, 'whatsapp', phone, template || 'whatsapp', message, 'sent');
  } catch (err) {
    console.error('[WhatsApp] Failed to send:', err);
    await logNotification(companyId, orderId, 'whatsapp', phone, template || 'whatsapp', message, 'failed');
  }
}

async function sendSms(companyId: string, phone: string, message: string, orderId?: string, template?: string): Promise<void> {
  if (!isSmsConfigured()) {
    await logNotification(companyId, orderId, 'sms', phone, template || 'sms', message, 'skipped_no_config');
    return;
  }

  const normalizedPhone = phone.startsWith('+91') ? phone.slice(3) : phone.replace(/^\+/, '');
  const payload = {
    flow_id: SMS_CONFIG.templateId,
    sender: SMS_CONFIG.senderId,
    mobiles: `91${normalizedPhone}`,
    VAR1: message,
  };

  try {
    const resp = await fetch(`${SMS_CONFIG.baseUrl}/flow/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authkey: SMS_CONFIG.authKey },
      body: JSON.stringify(payload),
    });
    const status = resp.ok ? 'sent' : 'failed';
    await logNotification(companyId, orderId, 'sms', phone, template || 'sms', message, status);
  } catch (err) {
    console.error('[SMS] Failed to send:', err);
    await logNotification(companyId, orderId, 'sms', phone, template || 'sms', message, 'failed');
  }
}

async function logNotification(
  companyId: string,
  orderId: string | undefined,
  type: string,
  recipient: string,
  template: string,
  message: string,
  status: string
): Promise<void> {
  try {
    await db.notificationLog.create({ data: { companyId, orderId, type, recipient, template, message, status } });
  } catch {}
}

export async function notifyOrderConfirmed(companyId: string, orderId: string): Promise<void> {
  const order = await db.order.findFirst({
    where: { id: orderId, companyId },
    include: { customer: true, createdBy: true },
  });
  if (!order) return;

  const vars = {
    orderNumber: order.orderNumber,
    eventType: order.eventType,
    eventDate: order.eventDate.toLocaleDateString('en-IN'),
    customerName: order.customer.name,
    totalAmount: Number(order.totalAmount).toFixed(2),
    advancePaid: Number(order.advancePaid).toFixed(2),
    balanceDue: Number(order.balanceDue).toFixed(2),
    headCount: String(order.headCount ?? 'N/A'),
    items: '',
  };

  const promises: Promise<void>[] = [];

  if (order.customer.fcmToken) {
    promises.push(sendNotification({ companyId, orderId, type: 'push', templateKey: TEMPLATES.ORDER_CONFIRMED, vars, fcmToken: order.customer.fcmToken }));
  }
  promises.push(sendNotification({ companyId, orderId, type: 'whatsapp', templateKey: TEMPLATES.ORDER_CONFIRMED, vars, phone: order.customer.phone }));

  const kitchenStaff = await db.staff.findMany({ where: { companyId, role: 'KITCHEN_STAFF', isActive: true, fcmToken: { not: null } } });
  for (const staff of kitchenStaff) {
    if (staff.fcmToken) {
      promises.push(sendNotification({ companyId, orderId, type: 'push', templateKey: TEMPLATES.KITCHEN_NEW_ORDER, vars, fcmToken: staff.fcmToken }));
    }
  }

  await Promise.allSettled(promises);
}

export async function notifyPaymentReceived(companyId: string, orderId: string, amount: number, method: string): Promise<void> {
  const order = await db.order.findFirst({ where: { id: orderId, companyId }, include: { customer: true } });
  if (!order) return;

  const vars = {
    orderNumber: order.orderNumber,
    customerName: order.customer.name,
    amount: amount.toFixed(2),
    method,
    balanceDue: Number(order.balanceDue).toFixed(2),
  };

  const promises: Promise<void>[] = [];
  if (order.customer.fcmToken) {
    promises.push(sendNotification({ companyId, orderId, type: 'push', templateKey: TEMPLATES.PAYMENT_RECEIVED, vars, fcmToken: order.customer.fcmToken }));
  }
  promises.push(sendNotification({ companyId, orderId, type: 'whatsapp', templateKey: TEMPLATES.PAYMENT_RECEIVED, vars, phone: order.customer.phone }));
  await Promise.allSettled(promises);
}

export async function notifyDeliveryDispatched(companyId: string, deliveryId: string): Promise<void> {
  const delivery = await db.delivery.findFirst({
    where: { id: deliveryId, companyId },
    include: { order: { include: { customer: true } }, address: true },
  });
  if (!delivery) return;

  const vars = {
    orderNumber: delivery.order.orderNumber,
    customerName: delivery.order.customer.name,
    timeWindow: `${delivery.timeWindowStart}–${delivery.timeWindowEnd}`,
    address: delivery.address.fullAddress,
  };

  const promises: Promise<void>[] = [];
  if (delivery.order.customer.fcmToken) {
    promises.push(sendNotification({ companyId, orderId: delivery.orderId, type: 'push', templateKey: TEMPLATES.DELIVERY_DISPATCHED, vars, fcmToken: delivery.order.customer.fcmToken }));
  }
  promises.push(sendNotification({ companyId, orderId: delivery.orderId, type: 'sms', templateKey: TEMPLATES.DELIVERY_DISPATCHED, vars, phone: delivery.order.customer.phone }));
  await Promise.allSettled(promises);
}

export async function notifyDriverAssigned(companyId: string, deliveryId: string): Promise<void> {
  const delivery = await db.delivery.findFirst({
    where: { id: deliveryId, companyId },
    include: { order: true, address: true },
  });
  if (!delivery?.assignedStaffId) return;

  const staff = await db.staff.findUnique({ where: { id: delivery.assignedStaffId } });
  if (!staff?.fcmToken) return;

  const vars = {
    orderNumber: delivery.order.orderNumber,
    deliveryDate: delivery.deliveryDate.toLocaleDateString('en-IN'),
    slot: delivery.slot,
    address: delivery.address.fullAddress,
  };

  await sendNotification({ companyId, orderId: delivery.orderId, type: 'push', templateKey: TEMPLATES.DRIVER_ASSIGNED, vars, fcmToken: staff.fcmToken });
}

export async function getNotificationLogs(companyId: string, orderId?: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const where: any = { companyId };
  if (orderId) where.orderId = orderId;
  const [logs, total] = await Promise.all([
    db.notificationLog.findMany({ where, skip, take: limit, orderBy: { sentAt: 'desc' } }),
    db.notificationLog.count({ where }),
  ]);
  return { logs, total, page, limit };
}
