"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllCompaniesWithStats = getAllCompaniesWithStats;
exports.getPlatformStats = getPlatformStats;
exports.changePlan = changePlan;
const database_1 = __importDefault(require("../../config/database"));
async function getAllCompaniesWithStats() {
    const companies = await database_1.default.company.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            _count: { select: { staff: true, orders: true, customers: true } },
        },
    });
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const enriched = await Promise.all(companies.map(async (c) => {
        const [ordersThisMonth, revenue] = await Promise.all([
            database_1.default.order.count({ where: { companyId: c.id, createdAt: { gte: monthStart } } }),
            database_1.default.payment.aggregate({ where: { companyId: c.id, isVerified: true }, _sum: { amount: true } }),
        ]);
        return {
            ...c,
            ordersThisMonth,
            totalRevenue: Number(revenue._sum.amount ?? 0),
        };
    }));
    return enriched;
}
async function getPlatformStats() {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(now);
    todayEnd.setHours(23, 59, 59, 999);
    const [totalCompanies, activeCompanies, totalOrders, todayOrders, ordersThisMonth, totalRevenue, monthRevenue,] = await Promise.all([
        database_1.default.company.count(),
        database_1.default.company.count({ where: { isActive: true } }),
        database_1.default.order.count(),
        database_1.default.order.count({ where: { createdAt: { gte: todayStart, lte: todayEnd } } }),
        database_1.default.order.count({ where: { createdAt: { gte: monthStart } } }),
        database_1.default.payment.aggregate({ where: { isVerified: true }, _sum: { amount: true } }),
        database_1.default.payment.aggregate({ where: { isVerified: true, paidAt: { gte: monthStart } }, _sum: { amount: true } }),
    ]);
    return {
        companies: { total: totalCompanies, active: activeCompanies, inactive: totalCompanies - activeCompanies },
        orders: { total: totalOrders, today: todayOrders, thisMonth: ordersThisMonth },
        revenue: {
            total: Number(totalRevenue._sum.amount ?? 0),
            thisMonth: Number(monthRevenue._sum.amount ?? 0),
        },
    };
}
async function changePlan(companyId, plan) {
    const company = await database_1.default.company.findUnique({ where: { id: companyId } });
    if (!company)
        throw Object.assign(new Error('Company not found'), { status: 404 });
    return database_1.default.company.update({ where: { id: companyId }, data: { plan } });
}
