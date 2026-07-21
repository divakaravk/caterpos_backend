import db from '../../config/database';
import { CreateMenuItemInput } from './menu.schema';

// Menu items are catalogue dishes with no pricing of their own (money is a
// per-plate rate captured per session at order time), so the only relation we
// still surface is the owning category.
const MENU_INCLUDE = { category: true };

export async function listMenuItems(companyId: string, categoryId?: string, availableOnly = false) {
  return db.menuItem.findMany({
    where: {
      companyId,
      ...(categoryId ? { categoryId } : {}),
      ...(availableOnly ? { isAvailable: true } : {}),
    },
    include: { category: { select: { id: true, name: true } } },
    orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
  });
}

export async function createMenuItem(companyId: string, data: CreateMenuItemInput) {
  return db.menuItem.create({
    data: { ...data, companyId },
    include: MENU_INCLUDE,
  });
}

export async function getMenuItemById(companyId: string, id: string) {
  const item = await db.menuItem.findFirst({ where: { id, companyId }, include: MENU_INCLUDE });
  if (!item) {
    const err: any = new Error('Menu item not found');
    err.status = 404;
    throw err;
  }
  return item;
}

export async function updateMenuItem(companyId: string, id: string, data: Partial<CreateMenuItemInput>) {
  return db.menuItem.update({
    where: { id, companyId },
    data,
    include: MENU_INCLUDE,
  });
}

export async function deleteMenuItem(companyId: string, id: string) {
  return db.menuItem.update({ where: { id, companyId }, data: { isAvailable: false } });
}

export async function toggleAvailability(companyId: string, id: string, isAvailable: boolean) {
  return db.menuItem.update({ where: { id, companyId }, data: { isAvailable } });
}
