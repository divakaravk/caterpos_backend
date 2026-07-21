import cron from 'node-cron';
import db from '../config/database';
import { sendNotification, TEMPLATES } from '../modules/notifications/notification.service';

export function startPaymentReminderJob(): void {
  cron.schedule('0 9 * * *', async () => {
    console.log('[Job] Running payment reminder check...');

    const twoDaysFromNow = new Date();
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
    const dayStart = new Date(twoDaysFromNow.setHours(0, 0, 0, 0));
    const dayEnd = new Date(twoDaysFromNow.setHours(23, 59, 59, 999));

    const orders = await db.order.findMany({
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

      await sendNotification({
        companyId: order.companyId,
        orderId: order.id,
        type: 'whatsapp',
        templateKey: TEMPLATES.PAYMENT_REMINDER,
        vars,
        phone: order.customer.phone,
      });

      await sendNotification({
        companyId: order.companyId,
        orderId: order.id,
        type: 'sms',
        templateKey: TEMPLATES.PAYMENT_REMINDER,
        vars,
        phone: order.customer.phone,
      });
    }
  }, { timezone: 'Asia/Kolkata' });

  console.log('[Job] Payment reminder job scheduled (9:00 AM IST daily)');
}
