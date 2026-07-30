import db from '../../config/database';
import { CreateSupplierInput, UpdateSupplierInput } from './supplier.schema';

const SUPPLIER_INCLUDE = {
  supplierType: { select: { id: true, name: true } },
  workers: { orderBy: { createdAt: 'asc' as const } },
} as const;

function normalizeWorkers(
  workers?: { name: string; phone?: string | null }[],
) {
  return (workers ?? [])
    .map((w) => ({
      name: w.name.trim(),
      phone: w.phone?.trim() ? w.phone.trim() : null,
    }))
    .filter((w) => w.name.length > 0);
}

async function assertSupplierType(companyId: string, supplierTypeId: string) {
  const type = await db.supplierType.findFirst({
    where: { id: supplierTypeId, companyId, isActive: true },
  });
  if (!type) {
    throw Object.assign(new Error('Supplier type not found'), { status: 404 });
  }
}

export async function listSuppliers(
  companyId: string,
  opts?: { supplierTypeId?: string; search?: string; includeInactive?: boolean },
) {
  const where: Record<string, unknown> = { companyId };
  if (!opts?.includeInactive) where.isActive = true;
  if (opts?.supplierTypeId) where.supplierTypeId = opts.supplierTypeId;
  if (opts?.search) {
    where.OR = [
      { name: { contains: opts.search, mode: 'insensitive' as const } },
      { phone: { contains: opts.search, mode: 'insensitive' as const } },
    ];
  }
  return db.supplier.findMany({
    where,
    orderBy: { name: 'asc' },
    include: SUPPLIER_INCLUDE,
  });
}

export async function createSupplier(companyId: string, data: CreateSupplierInput) {
  await assertSupplierType(companyId, data.supplierTypeId);
  const workers = normalizeWorkers(data.workers);

  return db.$transaction(async (tx) => {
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

export async function updateSupplier(
  companyId: string,
  id: string,
  data: UpdateSupplierInput,
) {
  const existing = await db.supplier.findFirst({ where: { id, companyId } });
  if (!existing) {
    throw Object.assign(new Error('Supplier not found'), { status: 404 });
  }
  if (data.supplierTypeId) {
    await assertSupplierType(companyId, data.supplierTypeId);
  }

  const { workers: rawWorkers, ...supplierData } = data;

  return db.$transaction(async (tx) => {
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

export async function toggleSupplierActive(companyId: string, id: string) {
  const existing = await db.supplier.findFirst({ where: { id, companyId } });
  if (!existing) {
    throw Object.assign(new Error('Supplier not found'), { status: 404 });
  }
  return db.supplier.update({
    where: { id },
    data: { isActive: !existing.isActive },
    include: SUPPLIER_INCLUDE,
  });
}
