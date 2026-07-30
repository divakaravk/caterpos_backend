"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getForOrder = getForOrder;
exports.upsertForOrder = upsertForOrder;
exports.updateSalaryForOrder = updateSalaryForOrder;
exports.payContractorForOrder = payContractorForOrder;
exports.deleteForOrder = deleteForOrder;
const database_1 = __importDefault(require("../../config/database"));
const CONTRACTOR_INCLUDE = {
    contractorType: { select: { id: true, name: true } },
    profile: {
        include: { contractorType: { select: { id: true, name: true } } },
    },
    workers: { orderBy: { createdAt: 'asc' } },
};
function round2(n) {
    return Math.round(n * 100) / 100;
}
function sumWorkerSalaries(workers) {
    return round2(workers.reduce((sum, w) => sum + Number(w.agreedAmount ?? 0), 0));
}
function deriveStatus(agreedAmount, amountPaid) {
    if (amountPaid <= 0)
        return 'PENDING';
    if (amountPaid >= agreedAmount)
        return 'PAID';
    return 'PARTIAL';
}
// 404s if the order isn't in this tenant — every contractor op is order-scoped.
async function assertOrder(orderId, companyId) {
    const order = await database_1.default.order.findFirst({
        where: { id: orderId, companyId },
        select: { id: true },
    });
    if (!order)
        throw Object.assign(new Error('Order not found'), { status: 404 });
}
async function getContractorOrThrow(orderId, companyId) {
    const contractor = await database_1.default.contractor.findFirst({
        where: { orderId, companyId },
        include: CONTRACTOR_INCLUDE,
    });
    if (!contractor) {
        throw Object.assign(new Error('Contractor not recorded for this order'), { status: 404 });
    }
    return contractor;
}
async function getForOrder(orderId, companyId) {
    await assertOrder(orderId, companyId);
    return database_1.default.contractor.findFirst({
        where: { orderId, companyId },
        include: CONTRACTOR_INCLUDE,
    });
}
/**
 * Creates or replaces the order's single contractor and its full worker list in
 * one transaction — the crew always ends up matching exactly what the client
 * submitted, with no orphaned worker rows left behind.
 */
async function upsertForOrder(orderId, companyId, data) {
    await assertOrder(orderId, companyId);
    let workers = (data.workers ?? []).filter((w) => w.name.trim().length > 0);
    // Resolve head contractor from master profile when profileId is given.
    let profileId = data.profileId ?? null;
    let contractorTypeId = data.contractorTypeId;
    let name = data.name;
    let phone = data.phone;
    let altPhone = data.altPhone ?? null;
    if (profileId) {
        const profile = await database_1.default.contractorProfile.findFirst({
            where: { id: profileId, companyId, isActive: true },
            include: { workers: { orderBy: { createdAt: 'asc' } } },
        });
        if (!profile) {
            throw Object.assign(new Error('Contractor profile not found'), { status: 404 });
        }
        contractorTypeId = profile.contractorTypeId;
        name = profile.name;
        phone = profile.phone;
        altPhone = profile.altPhone;
        // When the client sends no crew, copy the directory profile's sub-workers.
        if (workers.length === 0 && profile.workers.length > 0) {
            workers.push(...profile.workers.map((w) => ({
                name: w.name,
                phone: w.phone,
                agreedAmount: 0,
            })));
        }
    }
    else {
        const type = await database_1.default.contractorType.findFirst({
            where: { id: contractorTypeId, companyId, isActive: true },
        });
        if (!type) {
            throw Object.assign(new Error('Contractor type not found'), { status: 404 });
        }
    }
    // Head contractor total = sum of sub-worker salaries (paid head-contractor-wise).
    const workerTotal = sumWorkerSalaries(workers);
    return database_1.default.$transaction(async (tx) => {
        const existing = await tx.contractor.findFirst({
            where: { orderId, companyId },
            select: { id: true, agreedAmount: true, amountPaid: true },
        });
        let contractorId;
        const resolvedAgreed = data.agreedAmount !== undefined
            ? data.agreedAmount
            : workerTotal > 0
                ? workerTotal
                : Number(existing?.agreedAmount ?? 0);
        if (existing) {
            contractorId = existing.id;
            const amountPaid = Number(existing.amountPaid);
            await tx.contractor.update({
                where: { id: existing.id },
                data: {
                    profileId,
                    contractorTypeId,
                    name,
                    phone,
                    altPhone,
                    agreedAmount: resolvedAgreed,
                    paymentStatus: deriveStatus(resolvedAgreed, amountPaid),
                },
            });
            await tx.contractorWorker.deleteMany({ where: { contractorId: existing.id } });
        }
        else {
            const created = await tx.contractor.create({
                data: {
                    orderId,
                    companyId,
                    profileId,
                    contractorTypeId,
                    name,
                    phone,
                    altPhone,
                    agreedAmount: resolvedAgreed,
                    paymentStatus: 'PENDING',
                },
            });
            contractorId = created.id;
        }
        if (workers.length > 0) {
            await tx.contractorWorker.createMany({
                data: workers.map((w) => ({
                    companyId,
                    contractorId,
                    name: w.name,
                    phone: w.phone ?? null,
                    agreedAmount: w.agreedAmount ?? 0,
                })),
            });
        }
        return tx.contractor.findFirst({
            where: { id: contractorId },
            include: CONTRACTOR_INCLUDE,
        });
    });
}
/** Set or revise the agreed labour cost (and optionally amount paid) for an order. */
async function updateSalaryForOrder(orderId, companyId, data) {
    const existing = await getContractorOrThrow(orderId, companyId);
    const agreedAmount = data.agreedAmount;
    const amountPaid = data.amountPaid ?? Number(existing.amountPaid);
    const status = deriveStatus(agreedAmount, amountPaid);
    return database_1.default.contractor.update({
        where: { id: existing.id },
        data: {
            agreedAmount,
            amountPaid,
            paymentStatus: status,
            paymentNotes: data.notes ?? existing.paymentNotes,
            paidAt: status === 'PENDING' ? null : (existing.paidAt ?? new Date()),
        },
        include: CONTRACTOR_INCLUDE,
    });
}
/** Record a payment toward the contractor's agreed amount. */
async function payContractorForOrder(orderId, companyId, data) {
    const existing = await getContractorOrThrow(orderId, companyId);
    const agreedAmount = Number(existing.agreedAmount);
    if (agreedAmount <= 0) {
        throw Object.assign(new Error('Set the agreed contractor salary before recording payment.'), { status: 400 });
    }
    const amountPaid = data.amountPaid ?? agreedAmount;
    const status = deriveStatus(agreedAmount, amountPaid);
    return database_1.default.contractor.update({
        where: { id: existing.id },
        data: {
            amountPaid,
            paymentStatus: status,
            paymentNotes: data.notes ?? existing.paymentNotes,
            paidAt: status === 'PENDING' ? null : new Date(),
        },
        include: CONTRACTOR_INCLUDE,
    });
}
async function deleteForOrder(orderId, companyId) {
    await assertOrder(orderId, companyId);
    await database_1.default.contractor.deleteMany({ where: { orderId, companyId } });
    return { success: true };
}
