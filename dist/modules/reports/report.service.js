"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardSummary = getDashboardSummary;
exports.getSalesReport = getSalesReport;
exports.getCategoryReport = getCategoryReport;
exports.getDeliveryReport = getDeliveryReport;
exports.getOverallReport = getOverallReport;
const database_1 = __importDefault(require("../../config/database"));
async function getDashboardSummary(companyId) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const [todayOrders, todayRevenue, pendingDeliveries, confirmedOrders, cancelledOrders, pendingPayments, advanceReceived, paymentsByMethod, dispatchOrders, draftOrders, upcomingOrders,] = await Promise.all([
        database_1.default.order.count({ where: { companyId, createdAt: { gte: todayStart, lte: todayEnd } } }),
        database_1.default.payment.aggregate({ where: { companyId, paidAt: { gte: todayStart, lte: todayEnd }, isVerified: true }, _sum: { amount: true } }),
        // "Deliveries" are OrderSessions (the old Delivery model was replaced by OrderSession).
        // Pending = scheduled for today but not yet delivered/completed/cancelled.
        database_1.default.orderSession.count({
            where: {
                companyId,
                eventDate: { gte: todayStart, lte: todayEnd },
                status: { notIn: ['DELIVERED', 'COMPLETED', 'CANCELLED'] },
            },
        }),
        database_1.default.order.count({ where: { companyId, status: 'CONFIRMED' } }),
        database_1.default.order.count({ where: { companyId, status: 'CANCELLED' } }),
        // Outstanding balance across all live orders, as a money amount.
        database_1.default.order.aggregate({
            where: { companyId, balanceDue: { gt: 0 }, status: { notIn: ['CANCELLED', 'DRAFT'] } },
            _sum: { balanceDue: true },
        }),
        // All-time verified advance collections (the deposit taken at confirmation).
        database_1.default.payment.aggregate({
            where: { companyId, isVerified: true, paymentType: 'ADVANCE' },
            _sum: { amount: true },
        }),
        // All-time verified collections split by how they were paid.
        database_1.default.payment.groupBy({
            by: ['method'],
            where: { companyId, isVerified: true },
            _sum: { amount: true },
        }),
        // Out for delivery — dispatched but not yet fully delivered/settled.
        database_1.default.order.count({ where: { companyId, status: 'IN_PROGRESS' } }),
        database_1.default.order.count({ where: { companyId, status: 'DRAFT' } }),
        // Confirmed-or-further orders with a live session still ahead.
        database_1.default.order.count({
            where: {
                companyId,
                status: { in: ['CONFIRMED', 'IN_PROGRESS', 'DELIVERED'] },
                sessions: { some: { eventDate: { gte: todayStart }, status: { not: 'CANCELLED' } } },
            },
        }),
    ]);
    // Flat shape consumed directly by the mobile app's DashboardReport.fromJson.
    return {
        todayOrders,
        pendingDeliveries,
        todayRevenue: Number(todayRevenue._sum.amount ?? 0),
        pendingPayments: Number(pendingPayments._sum.balanceDue ?? 0),
        confirmedOrders,
        cancelledOrders,
        advanceReceived: Number(advanceReceived._sum.amount ?? 0),
        paymentsByMethod: Object.fromEntries(paymentsByMethod.map((p) => [p.method, Number(p._sum.amount ?? 0)])),
        dispatchOrders,
        draftOrders,
        upcomingOrders,
    };
}
async function getSalesReport(companyId, dateFrom, dateTo) {
    const start = new Date(dateFrom);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateTo);
    end.setHours(23, 59, 59, 999);
    const [orders, payments, sessionItems] = await Promise.all([
        database_1.default.order.findMany({
            where: { companyId, createdAt: { gte: start, lte: end }, status: { notIn: ['CANCELLED'] } },
            select: { id: true, totalAmount: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
        }),
        database_1.default.payment.aggregate({
            where: { companyId, paidAt: { gte: start, lte: end }, isVerified: true },
            _sum: { amount: true },
        }),
        database_1.default.sessionItem.findMany({
            where: {
                companyId,
                session: { order: { createdAt: { gte: start, lte: end }, status: { notIn: ['CANCELLED'] } } },
            },
            select: {
                totalPrice: true,
                menuItem: { select: { categoryId: true, category: { select: { name: true } } } },
            },
        }),
    ]);
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const totalCollected = Number(payments._sum.amount ?? 0);
    // Revenue & order count grouped by calendar day.
    const dateMap = new Map();
    for (const o of orders) {
        const key = o.createdAt.toISOString().slice(0, 10);
        const existing = dateMap.get(key) ?? { date: key, revenue: 0, orders: 0 };
        existing.revenue += Number(o.totalAmount);
        existing.orders += 1;
        dateMap.set(key, existing);
    }
    const byDate = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
    // Revenue grouped by menu category.
    const catMap = new Map();
    for (const item of sessionItems) {
        const categoryId = item.menuItem.categoryId ?? 'uncategorized';
        const categoryName = item.menuItem.category?.name ?? 'Uncategorized';
        const existing = catMap.get(categoryId) ?? { categoryId, categoryName, revenue: 0, orderCount: 0 };
        existing.revenue += Number(item.totalPrice);
        existing.orderCount += 1;
        catMap.set(categoryId, existing);
    }
    const byCategory = Array.from(catMap.values()).sort((a, b) => b.revenue - a.revenue);
    // Shape consumed by the mobile app's SalesReport.fromJson.
    return {
        totalRevenue,
        totalCollected,
        totalPending: totalRevenue - totalCollected,
        totalOrders: orders.length,
        byDate,
        byCategory,
    };
}
async function getCategoryReport(companyId, dateFrom, dateTo) {
    const start = new Date(dateFrom);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateTo);
    end.setHours(23, 59, 59, 999);
    const items = await database_1.default.sessionItem.findMany({
        where: {
            companyId,
            session: { order: { createdAt: { gte: start, lte: end }, status: { notIn: ['CANCELLED'] } } },
        },
        select: {
            totalPrice: true,
            menuItem: { select: { categoryId: true, category: { select: { name: true } } } },
        },
    });
    const categoryMap = new Map();
    for (const item of items) {
        const categoryId = item.menuItem.categoryId ?? 'uncategorized';
        const categoryName = item.menuItem.category?.name ?? 'Uncategorized';
        const existing = categoryMap.get(categoryId) ?? { categoryId, categoryName, revenue: 0, orderCount: 0 };
        existing.revenue += Number(item.totalPrice);
        existing.orderCount += 1;
        categoryMap.set(categoryId, existing);
    }
    return Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue);
}
async function getDeliveryReport(companyId, dateFrom, dateTo) {
    const start = new Date(dateFrom);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateTo);
    end.setHours(23, 59, 59, 999);
    // Deliveries are OrderSessions (the old Delivery model was replaced by OrderSession).
    const deliveries = await database_1.default.orderSession.findMany({
        where: { companyId, eventDate: { gte: start, lte: end } },
        include: { order: { select: { orderNumber: true, customer: { select: { name: true } } } }, address: true },
        orderBy: [{ eventDate: 'asc' }, { slot: 'asc' }],
    });
    const total = deliveries.length;
    const delivered = deliveries.filter((d) => d.status === 'DELIVERED' || d.status === 'COMPLETED').length;
    const pending = deliveries.filter((d) => d.status === 'SCHEDULED').length;
    return { deliveries, summary: { total, delivered, pending, completion: total ? (delivered / total * 100).toFixed(1) : '0' } };
}
/**
 * Company-wide roll-up plus per-customer breakdown (orders by status, money,
 * contractors used). Optional date range filters on order.createdAt.
 */
async function getOverallReport(companyId, dateFrom, dateTo) {
    const createdAt = dateFrom && dateTo
        ? (() => {
            const start = new Date(dateFrom);
            start.setHours(0, 0, 0, 0);
            const end = new Date(dateTo);
            end.setHours(23, 59, 59, 999);
            return { gte: start, lte: end };
        })()
        : undefined;
    const orderWhere = {
        companyId,
        ...(createdAt ? { createdAt } : {}),
    };
    const paymentWhere = {
        companyId,
        isVerified: true,
        ...(createdAt ? { paidAt: createdAt } : {}),
    };
    const [orders, paymentsAgg, paymentsByMethod, customerCount] = await Promise.all([
        database_1.default.order.findMany({
            where: orderWhere,
            select: {
                id: true,
                orderNumber: true,
                status: true,
                totalAmount: true,
                advancePaid: true,
                balanceDue: true,
                customerId: true,
                customer: { select: { id: true, name: true, phone: true } },
                contractor: {
                    select: {
                        name: true,
                        phone: true,
                        workers: { select: { name: true, role: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        }),
        database_1.default.payment.aggregate({
            where: paymentWhere,
            _sum: { amount: true },
        }),
        database_1.default.payment.groupBy({
            by: ['method'],
            where: paymentWhere,
            _sum: { amount: true },
        }),
        database_1.default.customer.count({ where: { companyId } }),
    ]);
    const liveOrders = orders.filter((o) => o.status !== 'CANCELLED');
    const totalRevenue = liveOrders.reduce((s, o) => s + Number(o.totalAmount), 0);
    const totalCollected = Number(paymentsAgg._sum.amount ?? 0);
    // Outstanding dues on non-cancelled, non-draft orders.
    const totalDue = liveOrders
        .filter((o) => o.status !== 'DRAFT')
        .reduce((s, o) => s + Number(o.balanceDue), 0);
    const statusCounts = {
        draft: orders.filter((o) => o.status === 'DRAFT').length,
        confirmed: orders.filter((o) => o.status === 'CONFIRMED').length,
        dispatch: orders.filter((o) => o.status === 'IN_PROGRESS').length,
        delivered: orders.filter((o) => o.status === 'DELIVERED').length,
        completed: orders.filter((o) => o.status === 'COMPLETED').length,
        cancelled: orders.filter((o) => o.status === 'CANCELLED').length,
    };
    const byCustomer = new Map();
    for (const o of orders) {
        const key = o.customerId;
        const bucket = byCustomer.get(key) ??
            {
                customerId: o.customer.id,
                customerName: o.customer.name,
                customerPhone: o.customer.phone,
                totalOrders: 0,
                draftOrders: 0,
                confirmedOrders: 0,
                dispatchOrders: 0,
                deliveredOrders: 0,
                completedOrders: 0,
                cancelledOrders: 0,
                totalAmount: 0,
                collected: 0,
                due: 0,
                contractors: [],
            };
        bucket.totalOrders += 1;
        switch (o.status) {
            case 'DRAFT':
                bucket.draftOrders += 1;
                break;
            case 'CONFIRMED':
                bucket.confirmedOrders += 1;
                break;
            case 'IN_PROGRESS':
                bucket.dispatchOrders += 1;
                break;
            case 'DELIVERED':
                bucket.deliveredOrders += 1;
                break;
            case 'COMPLETED':
                bucket.completedOrders += 1;
                break;
            case 'CANCELLED':
                bucket.cancelledOrders += 1;
                break;
        }
        if (o.status !== 'CANCELLED') {
            bucket.totalAmount += Number(o.totalAmount);
            bucket.collected += Number(o.advancePaid);
            if (o.status !== 'DRAFT') {
                bucket.due += Number(o.balanceDue);
            }
        }
        if (o.contractor) {
            bucket.contractors.push({
                name: o.contractor.name,
                phone: o.contractor.phone,
                workerCount: o.contractor.workers.length,
                orderNumber: o.orderNumber,
            });
        }
        byCustomer.set(key, bucket);
    }
    const customers = Array.from(byCustomer.values()).sort((a, b) => b.totalAmount - a.totalAmount);
    // Unique contractor names across the company for a quick roll-up.
    const contractorNames = new Set();
    for (const c of customers) {
        for (const ct of c.contractors)
            contractorNames.add(ct.name.trim().toLowerCase());
    }
    return {
        generatedAt: new Date().toISOString(),
        dateFrom: dateFrom ?? null,
        dateTo: dateTo ?? null,
        summary: {
            totalCustomers: customerCount,
            customersWithOrders: customers.length,
            totalOrders: orders.length,
            totalRevenue,
            totalCollected,
            totalDue,
            totalPending: totalDue,
            statusCounts,
            paymentsByMethod: Object.fromEntries(paymentsByMethod.map((p) => [p.method, Number(p._sum.amount ?? 0)])),
            uniqueContractors: contractorNames.size,
            ordersWithContractor: customers.reduce((s, c) => s + c.contractors.length, 0),
        },
        customers,
    };
}
