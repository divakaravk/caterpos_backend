"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCompany = registerCompany;
exports.completeOnboarding = completeOnboarding;
exports.createCompany = createCompany;
exports.listCompanies = listCompanies;
exports.getCompanyById = getCompanyById;
exports.getCompanyBySlug = getCompanyBySlug;
exports.updateCompany = updateCompany;
exports.setCompanyActive = setCompanyActive;
exports.getCompanyStats = getCompanyStats;
const database_1 = __importDefault(require("../../config/database"));
function notFound() {
    return Object.assign(new Error('Company not found'), { status: 404 });
}
function slugify(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
// Generate a slug that is guaranteed unique by appending -2, -3, ... on collision.
async function uniqueSlug(name) {
    const base = slugify(name) || 'company';
    let candidate = base;
    let n = 1;
    // Loop is bounded in practice; each iteration checks one more suffix.
    while (await database_1.default.company.findUnique({ where: { slug: candidate } })) {
        n += 1;
        candidate = `${base}-${n}`;
    }
    return candidate;
}
const DEFAULT_CATEGORIES = {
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
async function registerCompany(data) {
    const slug = await uniqueSlug(data.companyName);
    const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const { company, staff } = await database_1.default.$transaction(async (tx) => {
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
        const categoryNames = DEFAULT_CATEGORIES[data.businessType] ?? DEFAULT_CATEGORIES['CATERING'];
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
async function completeOnboarding(id) {
    const existing = await database_1.default.company.findUnique({ where: { id } });
    if (!existing)
        throw notFound();
    return database_1.default.company.update({ where: { id }, data: { hasCompletedOnboarding: true } });
}
async function createCompany(data) {
    return database_1.default.company.create({
        data: {
            ...data,
            trialEndsAt: data.trialEndsAt ? new Date(data.trialEndsAt) : null,
            subscriptionEndsAt: data.subscriptionEndsAt ? new Date(data.subscriptionEndsAt) : null,
        },
    });
}
async function listCompanies() {
    return database_1.default.company.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            _count: { select: { staff: true, orders: true, customers: true } },
        },
    });
}
async function getCompanyById(id) {
    const company = await database_1.default.company.findUnique({
        where: { id },
        include: { _count: { select: { staff: true, orders: true, customers: true } } },
    });
    if (!company)
        throw notFound();
    return company;
}
async function getCompanyBySlug(slug) {
    const company = await database_1.default.company.findUnique({ where: { slug } });
    if (!company)
        throw notFound();
    return company;
}
async function updateCompany(id, data) {
    const existing = await database_1.default.company.findUnique({ where: { id } });
    if (!existing)
        throw notFound();
    return database_1.default.company.update({
        where: { id },
        data: {
            ...data,
            trialEndsAt: data.trialEndsAt ? new Date(data.trialEndsAt) : undefined,
            subscriptionEndsAt: data.subscriptionEndsAt ? new Date(data.subscriptionEndsAt) : undefined,
        },
    });
}
async function setCompanyActive(id, isActive) {
    const existing = await database_1.default.company.findUnique({ where: { id } });
    if (!existing)
        throw notFound();
    return database_1.default.company.update({ where: { id }, data: { isActive } });
}
async function getCompanyStats(id) {
    const existing = await database_1.default.company.findUnique({ where: { id } });
    if (!existing)
        throw notFound();
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [staffCount, customerCount, totalOrders, ordersThisMonth, revenue] = await Promise.all([
        database_1.default.staff.count({ where: { companyId: id, isActive: true } }),
        database_1.default.customer.count({ where: { companyId: id } }),
        database_1.default.order.count({ where: { companyId: id } }),
        database_1.default.order.count({ where: { companyId: id, createdAt: { gte: monthStart } } }),
        database_1.default.payment.aggregate({ where: { companyId: id, isVerified: true }, _sum: { amount: true } }),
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
