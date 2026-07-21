import db from '../../config/database';
import {
  CreateContractorTypeInput,
  UpdateContractorTypeInput,
} from './contractor-type.schema';

export async function listContractorTypes(companyId: string, includeInactive = false) {
  return db.contractorType.findMany({
    where: { companyId, ...(includeInactive ? {} : { isActive: true }) },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { profiles: true } } },
  });
}

export async function createContractorType(
  companyId: string,
  data: CreateContractorTypeInput,
) {
  return db.contractorType.create({ data: { ...data, companyId } });
}

export async function updateContractorType(
  companyId: string,
  id: string,
  data: UpdateContractorTypeInput,
) {
  return db.contractorType.update({ where: { id, companyId }, data });
}

export async function deleteContractorType(companyId: string, id: string) {
  return db.contractorType.update({
    where: { id, companyId },
    data: { isActive: false },
  });
}
