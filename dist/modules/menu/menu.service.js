"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listMenuItems = listMenuItems;
exports.createMenuItem = createMenuItem;
exports.getMenuItemById = getMenuItemById;
exports.updateMenuItem = updateMenuItem;
exports.deleteMenuItem = deleteMenuItem;
exports.toggleAvailability = toggleAvailability;
const database_1 = __importDefault(require("../../config/database"));
// Menu items are catalogue dishes with no pricing of their own (money is a
// per-plate rate captured per session at order time), so the only relation we
// still surface is the owning category.
const MENU_INCLUDE = { category: true };
async function listMenuItems(companyId, categoryId, availableOnly = false) {
    return database_1.default.menuItem.findMany({
        where: {
            companyId,
            ...(categoryId ? { categoryId } : {}),
            ...(availableOnly ? { isAvailable: true } : {}),
        },
        include: { category: { select: { id: true, name: true } } },
        orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
    });
}
async function createMenuItem(companyId, data) {
    return database_1.default.menuItem.create({
        data: { ...data, companyId },
        include: MENU_INCLUDE,
    });
}
async function getMenuItemById(companyId, id) {
    const item = await database_1.default.menuItem.findFirst({ where: { id, companyId }, include: MENU_INCLUDE });
    if (!item) {
        const err = new Error('Menu item not found');
        err.status = 404;
        throw err;
    }
    return item;
}
async function updateMenuItem(companyId, id, data) {
    return database_1.default.menuItem.update({
        where: { id, companyId },
        data,
        include: MENU_INCLUDE,
    });
}
async function deleteMenuItem(companyId, id) {
    return database_1.default.menuItem.update({ where: { id, companyId }, data: { isAvailable: false } });
}
async function toggleAvailability(companyId, id, isAvailable) {
    return database_1.default.menuItem.update({ where: { id, companyId }, data: { isAvailable } });
}
