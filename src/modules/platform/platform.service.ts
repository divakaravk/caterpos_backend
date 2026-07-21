import db from '../../config/database';
import { PlanType } from '../../generated/prisma/enums';

export async function getAllCompaniesWithStats() {
  const companies = await db.company.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { staff: true, orders: true, customers: true } },
    },
  });

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const enriched = await Promise.all(
    companies.map(async (c) => {
      const [ordersThisMonth, revenue] = await Promise.all([
        db.order.count({ where: { companyId: c.id, createdAt: { gte: monthStart } } }),
        db.payment.aggregate({ where: { companyId: c.id, isVerified: true }, _sum: { amount: true } }),
      ]);
      return {
        ...c,
        ordersThisMonth,
        totalRevenue: Number(revenue._sum.amount ?? 0),
      };
    })
  );

  return enriched;
}

export async function getPlatformStats() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const [
    totalCompanies,
    activeCompanies,
    totalOrders,
    todayOrders,
    ordersThisMonth,
    totalRevenue,
    monthRevenue,
  ] = await Promise.all([
    db.company.count(),
    db.company.count({ where: { isActive: true } }),
    db.order.count(),
    db.order.count({ where: { createdAt: { gte: todayStart, lte: todayEnd } } }),
    db.order.count({ where: { createdAt: { gte: monthStart } } }),
    db.payment.aggregate({ where: { isVerified: true }, _sum: { amount: true } }),
    db.payment.aggregate({ where: { isVerified: true, paidAt: { gte: monthStart } }, _sum: { amount: true } }),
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

export async function changePlan(companyId: string, plan: PlanType) {
  const company = await db.company.findUnique({ where: { id: companyId } });
  if (!company) throw Object.assign(new Error('Company not found'), { status: 404 });
  return db.company.update({ where: { id: companyId }, data: { plan } });
}
