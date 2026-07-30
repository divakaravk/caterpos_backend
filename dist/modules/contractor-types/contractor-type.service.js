"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listContractorTypes = listContractorTypes;
exports.createContractorType = createContractorType;
exports.updateContractorType = updateContractorType;
exports.deleteContractorType = deleteContractorType;
const database_1 = __importDefault(require("../../config/database"));
async function listContractorTypes(companyId, includeInactive = false) {
    return database_1.default.contractorType.findMany({
        where: { companyId, ...(includeInactive ? {} : { isActive: true }) },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: { _count: { select: { profiles: true } } },
    });
}
async function createContractorType(companyId, data) {
    return database_1.default.contractorType.create({ data: { ...data, companyId } });
}
async function updateContractorType(companyId, id, data) {
    return database_1.default.contractorType.update({ where: { id, companyId }, data });
}
async function deleteContractorType(companyId, id) {
    return database_1.default.contractorType.update({
        where: { id, companyId },
        data: { isActive: false },
    });
}
