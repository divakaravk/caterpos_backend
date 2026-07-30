"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCategories = listCategories;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
const database_1 = __importDefault(require("../../config/database"));
async function listCategories(companyId, includeInactive = false) {
    return database_1.default.category.findMany({
        where: { companyId, ...(includeInactive ? {} : { isActive: true }) },
        orderBy: { sortOrder: 'asc' },
        include: { _count: { select: { menuItems: true } } },
    });
}
async function createCategory(companyId, data) {
    return database_1.default.category.create({ data: { ...data, companyId } });
}
async function updateCategory(companyId, id, data) {
    return database_1.default.category.update({ where: { id, companyId }, data });
}
async function deleteCategory(companyId, id) {
    return database_1.default.category.update({ where: { id, companyId }, data: { isActive: false } });
}
