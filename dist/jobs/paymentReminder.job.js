"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startPaymentReminderJob = startPaymentReminderJob;
const node_cron_1 = __importDefault(require("node-cron"));
const database_1 = __importDefault(require("../config/database"));
const notification_service_1 = require("../modules/notifications/notification.service");
function startPaymentReminderJob() {
    node_cron_1.default.schedule('0 9 * * *', async () => {
        console.log('[Job] Running payment reminder check...');
        const twoDaysFromNow = new Date();
        twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
        const dayStart = new Date(twoDaysFromNow.setHours(0, 0, 0, 0));
        const dayEnd = new Date(twoDaysFromNow.setHours(23, 59, 59, 999));
        const orders = await database_1.default.order.findMany({
            where: {
                eventDate: { gte: dayStart, lte: dayEnd },
                balanceDue: { gt: 0 },
                status: { in: ['CONFIRMED', 'IN_KITCHEN', 'PACKED'] },
            },
            include: { customer: true },
        });
        console.log(`[Job] Sending payment reminders to ${orders.length} orders`);
        for (const order of orders) {
            const vars = {
                orderNumber: order.orderNumber,
                customerName: order.customer.name,
                balanceDue: Number(order.balanceDue).toFixed(2),
                eventDate: order.eventDate.toLocaleDateString('en-IN'),
            };
            await (0, notification_service_1.sendNotification)({
                companyId: order.companyId,
                orderId: order.id,
                type: 'whatsapp',
                templateKey: notification_service_1.TEMPLATES.PAYMENT_REMINDER,
                vars,
                phone: order.customer.phone,
            });
            await (0, notification_service_1.sendNotification)({
                companyId: order.companyId,
                orderId: order.id,
                type: 'sms',
                templateKey: notification_service_1.TEMPLATES.PAYMENT_REMINDER,
                vars,
                phone: order.customer.phone,
            });
        }
    }, { timezone: 'Asia/Kolkata' });
    console.log('[Job] Payment reminder job scheduled (9:00 AM IST daily)');
}
