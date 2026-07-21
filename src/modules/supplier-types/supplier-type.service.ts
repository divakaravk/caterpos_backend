import db from '../../config/database';
import { CreateSupplierTypeInput, UpdateSupplierTypeInput } from './supplier-type.schema';

export async function listSupplierTypes(companyId: string, includeInactive = false) {
  return db.supplierType.findMany({
    where: { companyId, ...(includeInactive ? {} : { isActive: true }) },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { suppliers: true } } },
  });
}

export async function createSupplierType(companyId: string, data: CreateSupplierTypeInput) {
  return db.supplierType.create({ data: { ...data, companyId } });
}

export async function updateSupplierType(
  companyId: string,
  id: string,
  data: UpdateSupplierTypeInput,
) {
  return db.supplierType.update({ where: { id, companyId }, data });
}

export async function deleteSupplierType(companyId: string, id: string) {
  return db.supplierType.update({
    where: { id, companyId },
    data: { isActive: false },
  });
}
