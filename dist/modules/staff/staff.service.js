"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateStaffSchema = exports.createStaffSchema = void 0;
exports.listStaff = listStaff;
exports.createStaff = createStaff;
exports.updateStaff = updateStaff;
exports.setStaffActive = setStaffActive;
exports.resetStaffDevice = resetStaffDevice;
const zod_1 = require("zod");
const enums_1 = require("../../generated/prisma/enums");
const database_1 = __importDefault(require("../../config/database"));
const salary_service_1 = require("../salary/salary.service");
exports.createStaffSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    phone: zod_1.z.string().regex(/^\+?[0-9]{10,13}$/),
    role: zod_1.z.nativeEnum(enums_1.Role),
    categoryId: zod_1.z.string().uuid().optional().nullable(),
    // Payroll: PERMANENT staff accrue monthlySalary automatically each month;
    // TEMPORARY staff are paid manually and skipped by the accrual cron.
    employmentType: zod_1.z.enum(['PERMANENT', 'TEMPORARY']).optional(),
    monthlySalary: zod_1.z.coerce.number().min(0).optional(),
});
exports.updateStaffSchema = exports.createStaffSchema.partial();
async function listStaff(companyId) {
    return database_1.default.staff.findMany({
        where: { companyId },
        orderBy: { createdAt: 'desc' },
        include: { category: { select: { id: true, name: true } } },
        omit: { fcmToken: true },
    });
}
async function createStaff(companyId, data, changedById) {
    const staff = await database_1.default.staff.create({ data: { ...data, companyId } });
    // Seed the revision log with the starting salary so the timeline is complete.
    await (0, salary_service_1.recordSalaryRevision)(companyId, staff.id, 0, Number(staff.monthlySalary), changedById);
    return staff;
}
async function updateStaff(companyId, id, data, changedById) {
    // Read the current salary first so a change can be captured in the audit log.
    const existing = await database_1.default.staff.findFirst({
        where: { id, companyId },
        select: { monthlySalary: true },
    });
    const updated = await database_1.default.staff.update({ where: { id, companyId }, data });
    if (existing && data.monthlySalary !== undefined) {
        await (0, salary_service_1.recordSalaryRevision)(companyId, id, Number(existing.monthlySalary), Number(updated.monthlySalary), changedById);
    }
    return updated;
}
async function setStaffActive(companyId, id, isActive) {
    return database_1.default.staff.update({ where: { id, companyId }, data: { isActive } });
}
/**
 * Unbind a staff member's device so they can log in from a new phone. Used when
 * a user changes/loses their device — device-bound login blocks them until an
 * admin clears the binding here.
 */
async function resetStaffDevice(companyId, id) {
    return database_1.default.staff.update({ where: { id, companyId }, data: { deviceId: null } });
}
