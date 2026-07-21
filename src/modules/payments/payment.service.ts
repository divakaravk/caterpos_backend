import db from '../../config/database';
import { CreatePaymentInput } from './payment.schema';

export async function getPaymentsByOrder(companyId: string, orderId: string) {
  const [payments, order] = await Promise.all([
    db.payment.findMany({ where: { orderId, companyId }, orderBy: { paidAt: 'asc' } }),
    db.order.findFirst({ where: { id: orderId, companyId }, select: { totalAmount: true, advancePaid: true, balanceDue: true } }),
  ]);
  return { payments, summary: order };
}

export async function recordPayment(companyId: string, data: CreatePaymentInput) {
  const order = await db.order.findFirst({ where: { id: data.orderId, companyId } });
  if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
  if (order.status === 'CANCELLED') throw Object.assign(new Error('Cannot record payment for cancelled order'), { status: 400 });

  const payment = await db.payment.create({
    data: {
      companyId,
      orderId: data.orderId,
      amount: data.amount,
      method: data.method,
      paymentType: data.paymentType,
      referenceNumber: data.referenceNumber,
      chequeDate: data.chequeDate ? new Date(data.chequeDate) : null,
      notes: data.notes,
      isVerified: data.method === 'CASH',
    },
  });

  await recalculateBalance(companyId, data.orderId);
  return payment;
}

export async function verifyPayment(companyId: string, paymentId: string, verifiedById: string) {
  const payment = await db.payment.findFirst({ where: { id: paymentId, companyId } });
  if (!payment) throw Object.assign(new Error('Payment not found'), { status: 404 });

  const updated = await db.payment.update({
    where: { id: paymentId },
    data: { isVerified: true, verifiedById },
  });

  await recalculateBalance(companyId, payment.orderId);
  return updated;
}

async function recalculateBalance(companyId: string, orderId: string) {
  const [order, payments] = await Promise.all([
    db.order.findFirst({ where: { id: orderId, companyId } }),
    db.payment.findMany({ where: { orderId, companyId, isVerified: true } }),
  ]);

  if (!order) return;

  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const balanceDue = Math.max(0, Number(order.totalAmount) - totalPaid);

  await db.order.update({
    where: { id: orderId },
    data: { advancePaid: totalPaid, balanceDue },
  });
}

export async function getPendingPayments(companyId: string) {
  return db.order.findMany({
    where: { companyId, balanceDue: { gt: 0 }, status: { notIn: ['CANCELLED', 'DRAFT'] } },
    include: { customer: { select: { name: true, phone: true } } },
    // REDESIGN(Step 8): order by earliest upcoming session date once sessions land.
    orderBy: { createdAt: 'asc' },
  });
}

export async function getPaymentReport(companyId: string, dateFrom: string, dateTo: string) {
  return db.payment.findMany({
    where: {
      companyId,
      paidAt: { gte: new Date(dateFrom), lte: new Date(dateTo) },
      isVerified: true,
    },
    include: { order: { select: { orderNumber: true, customer: { select: { name: true } } } } },
    orderBy: { paidAt: 'asc' },
  });
}
