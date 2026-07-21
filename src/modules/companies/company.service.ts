import db from '../../config/database';
import { CreateCompanyInput, UpdateCompanyInput, RegisterCompanyInput } from './company.schema';

function notFound(): Error {
  return Object.assign(new Error('Company not found'), { status: 404 });
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Generate a slug that is guaranteed unique by appending -2, -3, ... on collision.
async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || 'company';
  let candidate = base;
  let n = 1;
  // Loop is bounded in practice; each iteration checks one more suffix.
  while (await db.company.findUnique({ where: { slug: candidate } })) {
    n += 1;
    candidate = `${base}-${n}`;
  }
  return candidate;
}

const DEFAULT_CATEGORIES: Record<string, string[]> = {
  CATERING: ['Veg Items', 'Non-Veg Items', 'Sweets'],
  TIFFIN: ['Breakfast', 'Lunch', 'Snacks'],
  SWEETS: ['Sweets', 'Savouries', 'Gift Boxes'],
  MIXED: ['Veg Items', 'Non-Veg Items', 'Sweets'],
};

/**
 * Public self-service onboarding: create the company, its first COMPANY_OWNER
 * staff record and seed default categories. Login is OTP-less: the app calls
 * /api/auth/login with the owner phone + returned slug, which binds the owner's
 * device on this first login.
 */
export async function registerCompany(data: RegisterCompanyInput) {
  const slug = await uniqueSlug(data.companyName);
  const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  const { company, staff } = await db.$transaction(async (tx) => {
    const company = await tx.company.create({
      data: {
        name: data.companyName,
        slug,
        phone: data.ownerPhone,
        address: data.city ?? null,
        plan: 'FREE',
        trialEndsAt,
      },
    });

    const staff = await tx.staff.create({
      data: {
        companyId: company.id,
        name: data.ownerName,
        phone: data.ownerPhone,
        role: 'COMPANY_OWNER',
      },
    });

    const categoryNames = DEFAULT_CATEGORIES[data.businessType] ?? DEFAULT_CATEGORIES['CATERING']!;
    await tx.category.createMany({
      data: categoryNames.map((name, i) => ({ companyId: company.id, name, sortOrder: i })),
    });

    return { company, staff };
  });

  return {
    companyId: company.id,
    companySlug: company.slug,
    staffId: staff.id,
  };
}

export async function completeOnboarding(id: string) {
  const existing = await db.company.findUnique({ where: { id } });
  if (!existing) throw notFound();
  return db.company.update({ where: { id }, data: { hasCompletedOnboarding: true } });
}

export async function createCompany(data: CreateCompanyInput) {
  return db.company.create({
    data: {
      ...data,
      trialEndsAt: data.trialEndsAt ? new Date(data.trialEndsAt) : null,
      subscriptionEndsAt: data.subscriptionEndsAt ? new Date(data.subscriptionEndsAt) : null,
    },
  });
}

export async function listCompanies() {
  return db.company.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { staff: true, orders: true, customers: true } },
    },
  });
}

export async function getCompanyById(id: string) {
  const company = await db.company.findUnique({
    where: { id },
    include: { _count: { select: { staff: true, orders: true, customers: true } } },
  });
  if (!company) throw notFound();
  return company;
}

export async function getCompanyBySlug(slug: string) {
  const company = await db.company.findUnique({ where: { slug } });
  if (!company) throw notFound();
  return company;
}

export async function updateCompany(id: string, data: UpdateCompanyInput) {
  const existing = await db.company.findUnique({ where: { id } });
  if (!existing) throw notFound();
  return db.company.update({
    where: { id },
    data: {
      ...data,
      trialEndsAt: data.trialEndsAt ? new Date(data.trialEndsAt) : undefined,
      subscriptionEndsAt: data.subscriptionEndsAt ? new Date(data.subscriptionEndsAt) : undefined,
    },
  });
}

export async function setCompanyActive(id: string, isActive: boolean) {
  const existing = await db.company.findUnique({ where: { id } });
  if (!existing) throw notFound();
  return db.company.update({ where: { id }, data: { isActive } });
}

export async function getCompanyStats(id: string) {
  const existing = await db.company.findUnique({ where: { id } });
  if (!existing) throw notFound();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [staffCount, customerCount, totalOrders, ordersThisMonth, revenue] = await Promise.all([
    db.staff.count({ where: { companyId: id, isActive: true } }),
    db.customer.count({ where: { companyId: id } }),
    db.order.count({ where: { companyId: id } }),
    db.order.count({ where: { companyId: id, createdAt: { gte: monthStart } } }),
    db.payment.aggregate({ where: { companyId: id, isVerified: true }, _sum: { amount: true } }),
  ]);

  return {
    staffCount,
    customerCount,
    totalOrders,
    ordersThisMonth,
    totalRevenue: Number(revenue._sum.amount ?? 0),
    plan: existing.plan,
    isActive: existing.isActive,
    maxStaff: existing.maxStaff,
    maxOrdersPerMonth: existing.maxOrdersPerMonth,
  };
}
