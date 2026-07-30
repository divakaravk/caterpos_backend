"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listSupplierTypes = listSupplierTypes;
exports.createSupplierType = createSupplierType;
exports.updateSupplierType = updateSupplierType;
exports.deleteSupplierType = deleteSupplierType;
const database_1 = __importDefault(require("../../config/database"));
async function listSupplierTypes(companyId, includeInactive = false) {
    return database_1.default.supplierType.findMany({
        where: { companyId, ...(includeInactive ? {} : { isActive: true }) },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: { _count: { select: { suppliers: true } } },
    });
}
async function createSupplierType(companyId, data) {
    return database_1.default.supplierType.create({ data: { ...data, companyId } });
}
async function updateSupplierType(companyId, id, data) {
    return database_1.default.supplierType.update({ where: { id, companyId }, data });
}
async function deleteSupplierType(companyId, id) {
    return database_1.default.supplierType.update({
        where: { id, companyId },
        data: { isActive: false },
    });
}
