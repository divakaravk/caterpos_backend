"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TEMPLATES = void 0;
exports.sendNotification = sendNotification;
exports.notifyOrderConfirmed = notifyOrderConfirmed;
exports.notifyPaymentReceived = notifyPaymentReceived;
exports.notifyDeliveryDispatched = notifyDeliveryDispatched;
exports.notifyDriverAssigned = notifyDriverAssigned;
exports.getNotificationLogs = getNotificationLogs;
const database_1 = __importDefault(require("../../config/database"));
const firebase_1 = require("../../config/firebase");
const whatsapp_1 = require("../../config/whatsapp");
const sms_1 = require("../../config/sms");
const notification_templates_1 = require("./notification.templates");
Object.defineProperty(exports, "TEMPLATES", { enumerable: true, get: function () { return notification_templates_1.TEMPLATES; } });
async function sendNotification(opts) {
    const rendered = (0, notification_templates_1.renderTemplate)(opts.templateKey, opts.vars);
    const promises = [];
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
async function sendPush(companyId, fcmToken, title, body, orderId) {
    const fcm = (0, firebase_1.messaging)();
    if (!fcm) {
        await logNotification(companyId, orderId, 'push', fcmToken, 'push', body, 'skipped_no_config');
        return;
    }
    try {
        await fcm.send({ token: fcmToken, notification: { title, body }, data: orderId ? { orderId } : {} });
        await logNotification(companyId, orderId, 'push', fcmToken, 'push', body, 'sent');
    }
    catch (err) {
        console.error('[FCM] Failed to send push:', err);
        await logNotification(companyId, orderId, 'push', fcmToken, 'push', body, 'failed');
    }
}
async function sendWhatsApp(companyId, phone, message, orderId, template) {
    const client = (0, whatsapp_1.getWhatsAppClient)();
    const formattedPhone = phone.startsWith('+') ? `whatsapp:${phone}` : `whatsapp:+91${phone}`;
    if (!client) {
        await logNotification(companyId, orderId, 'whatsapp', phone, template || 'whatsapp', message, 'skipped_no_config');
        return;
    }
    try {
        await client.messages.create({ from: whatsapp_1.WHATSAPP_FROM, to: formattedPhone, body: message });
        await logNotification(companyId, orderId, 'whatsapp', phone, template || 'whatsapp', message, 'sent');
    }
    catch (err) {
        console.error('[WhatsApp] Failed to send:', err);
        await logNotification(companyId, orderId, 'whatsapp', phone, template || 'whatsapp', message, 'failed');
    }
}
async function sendSms(companyId, phone, message, orderId, template) {
    if (!(0, sms_1.isSmsConfigured)()) {
        await logNotification(companyId, orderId, 'sms', phone, template || 'sms', message, 'skipped_no_config');
        return;
    }
    const normalizedPhone = phone.startsWith('+91') ? phone.slice(3) : phone.replace(/^\+/, '');
    const payload = {
        flow_id: sms_1.SMS_CONFIG.templateId,
        sender: sms_1.SMS_CONFIG.senderId,
        mobiles: `91${normalizedPhone}`,
        VAR1: message,
    };
    try {
        const resp = await fetch(`${sms_1.SMS_CONFIG.baseUrl}/flow/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', authkey: sms_1.SMS_CONFIG.authKey },
            body: JSON.stringify(payload),
        });
        const status = resp.ok ? 'sent' : 'failed';
        await logNotification(companyId, orderId, 'sms', phone, template || 'sms', message, status);
    }
    catch (err) {
        console.error('[SMS] Failed to send:', err);
        await logNotification(companyId, orderId, 'sms', phone, template || 'sms', message, 'failed');
    }
}
async function logNotification(companyId, orderId, type, recipient, template, message, status) {
    try {
        await database_1.default.notificationLog.create({ data: { companyId, orderId, type, recipient, template, message, status } });
    }
    catch { }
}
async function notifyOrderConfirmed(companyId, orderId) {
    const order = await database_1.default.order.findFirst({
        where: { id: orderId, companyId },
        include: { customer: true, createdBy: true },
    });
    if (!order)
        return;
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
    const promises = [];
    if (order.customer.fcmToken) {
        promises.push(sendNotification({ companyId, orderId, type: 'push', templateKey: notification_templates_1.TEMPLATES.ORDER_CONFIRMED, vars, fcmToken: order.customer.fcmToken }));
    }
    promises.push(sendNotification({ companyId, orderId, type: 'whatsapp', templateKey: notification_templates_1.TEMPLATES.ORDER_CONFIRMED, vars, phone: order.customer.phone }));
    const kitchenStaff = await database_1.default.staff.findMany({ where: { companyId, role: 'KITCHEN_STAFF', isActive: true, fcmToken: { not: null } } });
    for (const staff of kitchenStaff) {
        if (staff.fcmToken) {
            promises.push(sendNotification({ companyId, orderId, type: 'push', templateKey: notification_templates_1.TEMPLATES.KITCHEN_NEW_ORDER, vars, fcmToken: staff.fcmToken }));
        }
    }
    await Promise.allSettled(promises);
}
async function notifyPaymentReceived(companyId, orderId, amount, method) {
    const order = await database_1.default.order.findFirst({ where: { id: orderId, companyId }, include: { customer: true } });
    if (!order)
        return;
    const vars = {
        orderNumber: order.orderNumber,
        customerName: order.customer.name,
        amount: amount.toFixed(2),
        method,
        balanceDue: Number(order.balanceDue).toFixed(2),
    };
    const promises = [];
    if (order.customer.fcmToken) {
        promises.push(sendNotification({ companyId, orderId, type: 'push', templateKey: notification_templates_1.TEMPLATES.PAYMENT_RECEIVED, vars, fcmToken: order.customer.fcmToken }));
    }
    promises.push(sendNotification({ companyId, orderId, type: 'whatsapp', templateKey: notification_templates_1.TEMPLATES.PAYMENT_RECEIVED, vars, phone: order.customer.phone }));
    await Promise.allSettled(promises);
}
async function notifyDeliveryDispatched(companyId, deliveryId) {
    const delivery = await database_1.default.delivery.findFirst({
        where: { id: deliveryId, companyId },
        include: { order: { include: { customer: true } }, address: true },
    });
    if (!delivery)
        return;
    const vars = {
        orderNumber: delivery.order.orderNumber,
        customerName: delivery.order.customer.name,
        timeWindow: `${delivery.timeWindowStart}–${delivery.timeWindowEnd}`,
        address: delivery.address.fullAddress,
    };
    const promises = [];
    if (delivery.order.customer.fcmToken) {
        promises.push(sendNotification({ companyId, orderId: delivery.orderId, type: 'push', templateKey: notification_templates_1.TEMPLATES.DELIVERY_DISPATCHED, vars, fcmToken: delivery.order.customer.fcmToken }));
    }
    promises.push(sendNotification({ companyId, orderId: delivery.orderId, type: 'sms', templateKey: notification_templates_1.TEMPLATES.DELIVERY_DISPATCHED, vars, phone: delivery.order.customer.phone }));
    await Promise.allSettled(promises);
}
async function notifyDriverAssigned(companyId, deliveryId) {
    const delivery = await database_1.default.delivery.findFirst({
        where: { id: deliveryId, companyId },
        include: { order: true, address: true },
    });
    if (!delivery?.assignedStaffId)
        return;
    const staff = await database_1.default.staff.findUnique({ where: { id: delivery.assignedStaffId } });
    if (!staff?.fcmToken)
        return;
    const vars = {
        orderNumber: delivery.order.orderNumber,
        deliveryDate: delivery.deliveryDate.toLocaleDateString('en-IN'),
        slot: delivery.slot,
        address: delivery.address.fullAddress,
    };
    await sendNotification({ companyId, orderId: delivery.orderId, type: 'push', templateKey: notification_templates_1.TEMPLATES.DRIVER_ASSIGNED, vars, fcmToken: staff.fcmToken });
}
async function getNotificationLogs(companyId, orderId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = { companyId };
    if (orderId)
        where.orderId = orderId;
    const [logs, total] = await Promise.all([
        database_1.default.notificationLog.findMany({ where, skip, take: limit, orderBy: { sentAt: 'desc' } }),
        database_1.default.notificationLog.count({ where }),
    ]);
    return { logs, total, page, limit };
}
