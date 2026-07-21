import cron from 'node-cron';
import db from '../config/database';
import { sendNotification, TEMPLATES } from '../modules/notifications/notification.service';

export function startDeliveryReminderJob(): void {
  cron.schedule('0 * * * *', async () => {
    console.log('[Job] Running delivery reminder check...');

    const now = new Date();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const deliveries = await db.delivery.findMany({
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
      if (!delivery.assignedStaffId) continue;

      const staff = await db.staff.findUnique({ where: { id: delivery.assignedStaffId } });
      if (!staff?.fcmToken) continue;

      const vars = {
        orderNumber: delivery.order.orderNumber,
        deliveryDate: delivery.deliveryDate.toLocaleDateString('en-IN'),
        slot: delivery.slot,
        address: delivery.address.fullAddress,
      };

      await sendNotification({
        companyId: delivery.companyId,
        orderId: delivery.orderId,
        type: 'push',
        templateKey: TEMPLATES.DRIVER_ASSIGNED,
        vars,
        fcmToken: staff.fcmToken,
      });
    }
  }, { timezone: 'Asia/Kolkata' });

  console.log('[Job] Delivery reminder job scheduled (hourly)');
}
