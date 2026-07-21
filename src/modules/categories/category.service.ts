import db from '../../config/database';
import { CreateCategoryInput } from './category.schema';

export async function listCategories(companyId: string, includeInactive = false) {
  return db.category.findMany({
    where: { companyId, ...(includeInactive ? {} : { isActive: true }) },
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { menuItems: true } } },
  });
}

export async function createCategory(companyId: string, data: CreateCategoryInput) {
  return db.category.create({ data: { ...data, companyId } });
}

export async function updateCategory(companyId: string, id: string, data: Partial<CreateCategoryInput>) {
  return db.category.update({ where: { id, companyId }, data });
}

export async function deleteCategory(companyId: string, id: string) {
  return db.category.update({ where: { id, companyId }, data: { isActive: false } });
}
