"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaymentsByOrder = getPaymentsByOrder;
exports.recordPayment = recordPayment;
exports.verifyPayment = verifyPayment;
exports.getPendingPayments = getPendingPayments;
exports.getPaymentReport = getPaymentReport;
const database_1 = __importDefault(require("../../config/database"));
async function getPaymentsByOrder(companyId, orderId) {
    const [payments, order] = await Promise.all([
        database_1.default.payment.findMany({ where: { orderId, companyId }, orderBy: { paidAt: 'asc' } }),
        database_1.default.order.findFirst({ where: { id: orderId, companyId }, select: { totalAmount: true, advancePaid: true, balanceDue: true } }),
    ]);
    return { payments, summary: order };
}
async function recordPayment(companyId, data) {
    const order = await database_1.default.order.findFirst({ where: { id: data.orderId, companyId } });
    if (!order)
        throw Object.assign(new Error('Order not found'), { status: 404 });
    if (order.status === 'CANCELLED')
        throw Object.assign(new Error('Cannot record payment for cancelled order'), { status: 400 });
    const payment = await database_1.default.payment.create({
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
async function verifyPayment(companyId, paymentId, verifiedById) {
    const payment = await database_1.default.payment.findFirst({ where: { id: paymentId, companyId } });
    if (!payment)
        throw Object.assign(new Error('Payment not found'), { status: 404 });
    const updated = await database_1.default.payment.update({
        where: { id: paymentId },
        data: { isVerified: true, verifiedById },
    });
    await recalculateBalance(companyId, payment.orderId);
    return updated;
}
async function recalculateBalance(companyId, orderId) {
    const [order, payments] = await Promise.all([
        database_1.default.order.findFirst({ where: { id: orderId, companyId } }),
        database_1.default.payment.findMany({ where: { orderId, companyId, isVerified: true } }),
    ]);
    if (!order)
        return;
    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const balanceDue = Math.max(0, Number(order.totalAmount) - totalPaid);
    await database_1.default.order.update({
        where: { id: orderId },
        data: { advancePaid: totalPaid, balanceDue },
    });
}
async function getPendingPayments(companyId) {
    return database_1.default.order.findMany({
        where: { companyId, balanceDue: { gt: 0 }, status: { notIn: ['CANCELLED', 'DRAFT'] } },
        include: { customer: { select: { name: true, phone: true } } },
        // REDESIGN(Step 8): order by earliest upcoming session date once sessions land.
        orderBy: { createdAt: 'asc' },
    });
}
async function getPaymentReport(companyId, dateFrom, dateTo) {
    return database_1.default.payment.findMany({
        where: {
            companyId,
            paidAt: { gte: new Date(dateFrom), lte: new Date(dateTo) },
            isVerified: true,
        },
        include: { order: { select: { orderNumber: true, customer: { select: { name: true } } } } },
        orderBy: { paidAt: 'asc' },
    });
}
