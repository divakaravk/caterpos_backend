"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startDeliveryReminderJob = startDeliveryReminderJob;
const node_cron_1 = __importDefault(require("node-cron"));
const database_1 = __importDefault(require("../config/database"));
const notification_service_1 = require("../modules/notifications/notification.service");
function startDeliveryReminderJob() {
    node_cron_1.default.schedule('0 * * * *', async () => {
        console.log('[Job] Running delivery reminder check...');
        const now = new Date();
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        const deliveries = await database_1.default.delivery.findMany({
            where: {
                deliveryDate: { gte: todayStart, lte: todayEnd },
                status: 'SCHEDULED',
                assignedStaffId: { not: null },
            },
            include: { order: true, address: true },
        });
        const upcoming = deliveries.filter((d) => {
            const [hours, minutes] = d.timeWindowStart.split(':').map(Number);
            const windowStart = new Date(d.deliveryDate);
            windowStart.setHours(hours, minutes, 0, 0);
            const diff = windowStart.getTime() - now.getTime();
            return diff > 0 && diff <= 2 * 60 * 60 * 1000 + 5 * 60 * 1000;
        });
        console.log(`[Job] Sending delivery reminders for ${upcoming.length} deliveries`);
        for (const delivery of upcoming) {
            if (!delivery.assignedStaffId)
                continue;
            const staff = await database_1.default.staff.findUnique({ where: { id: delivery.assignedStaffId } });
            if (!staff?.fcmToken)
                continue;
            const vars = {
                orderNumber: delivery.order.orderNumber,
                deliveryDate: delivery.deliveryDate.toLocaleDateString('en-IN'),
                slot: delivery.slot,
                address: delivery.address.fullAddress,
            };
            await (0, notification_service_1.sendNotification)({
                companyId: delivery.companyId,
                orderId: delivery.orderId,
                type: 'push',
                templateKey: notification_service_1.TEMPLATES.DRIVER_ASSIGNED,
                vars,
                fcmToken: staff.fcmToken,
            });
        }
    }, { timezone: 'Asia/Kolkata' });
    console.log('[Job] Delivery reminder job scheduled (hourly)');
}
