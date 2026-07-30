"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listSuppliers = listSuppliers;
exports.createSupplier = createSupplier;
exports.updateSupplier = updateSupplier;
exports.toggleSupplierActive = toggleSupplierActive;
const database_1 = __importDefault(require("../../config/database"));
const SUPPLIER_INCLUDE = {
    supplierType: { select: { id: true, name: true } },
    workers: { orderBy: { createdAt: 'asc' } },
};
function normalizeWorkers(workers) {
    return (workers ?? [])
        .map((w) => ({
        name: w.name.trim(),
        phone: w.phone?.trim() ? w.phone.trim() : null,
    }))
        .filter((w) => w.name.length > 0);
}
async function assertSupplierType(companyId, supplierTypeId) {
    const type = await database_1.default.supplierType.findFirst({
        where: { id: supplierTypeId, companyId, isActive: true },
    });
    if (!type) {
        throw Object.assign(new Error('Supplier type not found'), { status: 404 });
    }
}
async function listSuppliers(companyId, opts) {
    const where = { companyId };
    if (!opts?.includeInactive)
        where.isActive = true;
    if (opts?.supplierTypeId)
        where.supplierTypeId = opts.supplierTypeId;
    if (opts?.search) {
        where.OR = [
            { name: { contains: opts.search, mode: 'insensitive' } },
            { phone: { contains: opts.search, mode: 'insensitive' } },
        ];
    }
    return database_1.default.supplier.findMany({
        where,
        orderBy: { name: 'asc' },
        include: SUPPLIER_INCLUDE,
    });
}
async function createSupplier(companyId, data) {
    await assertSupplierType(companyId, data.supplierTypeId);
    const workers = normalizeWorkers(data.workers);
    return database_1.default.$transaction(async (tx) => {
        const supplier = await tx.supplier.create({
            data: {
                companyId,
                supplierTypeId: data.supplierTypeId,
                name: data.name,
                phone: data.phone ?? null,
                address: data.address ?? null,
                isActive: data.isActive ?? true,
            },
        });
        if (workers.length > 0) {
            await tx.supplierWorker.createMany({
                data: workers.map((w) => ({
                    companyId,
                    supplierId: supplier.id,
                    name: w.name,
                    phone: w.phone,
                })),
            });
        }
        return tx.supplier.findFirst({
            where: { id: supplier.id },
            include: SUPPLIER_INCLUDE,
        });
    });
}
async function updateSupplier(companyId, id, data) {
    const existing = await database_1.default.supplier.findFirst({ where: { id, companyId } });
    if (!existing) {
        throw Object.assign(new Error('Supplier not found'), { status: 404 });
    }
    if (data.supplierTypeId) {
        await assertSupplierType(companyId, data.supplierTypeId);
    }
    const { workers: rawWorkers, ...supplierData } = data;
    return database_1.default.$transaction(async (tx) => {
        await tx.supplier.update({
            where: { id },
            data: supplierData,
        });
        if (rawWorkers !== undefined) {
            const workers = normalizeWorkers(rawWorkers);
            await tx.supplierWorker.deleteMany({ where: { supplierId: id } });
            if (workers.length > 0) {
                await tx.supplierWorker.createMany({
                    data: workers.map((w) => ({
                        companyId,
                        supplierId: id,
                        name: w.name,
                        phone: w.phone,
                    })),
                });
            }
        }
        return tx.supplier.findFirst({
            where: { id },
            include: SUPPLIER_INCLUDE,
        });
    });
}
async function toggleSupplierActive(companyId, id) {
    const existing = await database_1.default.supplier.findFirst({ where: { id, companyId } });
    if (!existing) {
        throw Object.assign(new Error('Supplier not found'), { status: 404 });
    }
    return database_1.default.supplier.update({
        where: { id },
        data: { isActive: !existing.isActive },
        include: SUPPLIER_INCLUDE,
    });
}
