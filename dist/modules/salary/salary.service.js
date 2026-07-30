"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.paySalarySchema = exports.updateSalarySchema = void 0;
exports.recordSalaryRevision = recordSalaryRevision;
exports.listSalaryRevisions = listSalaryRevisions;
exports.listSalaryForStaff = listSalaryForStaff;
exports.listSalaryForMonth = listSalaryForMonth;
exports.updateSalary = updateSalary;
exports.paySalary = paySalary;
exports.accrueMonthlySalaries = accrueMonthlySalaries;
const zod_1 = require("zod");
const database_1 = __importDefault(require("../../config/database"));
/**
 * Update a single monthly payroll row — used by an admin to settle a month:
 * adjust the amount due (e.g. a one-off deduction/bonus), record how much was
 * paid, add a note. `status` and `paidAt` are derived from amountPaid vs
 * amountDue unless explicitly provided.
 */
exports.updateSalarySchema = zod_1.z.object({
    amountDue: zod_1.z.coerce.number().min(0).optional(),
    amountPaid: zod_1.z.coerce.number().min(0).optional(),
    status: zod_1.z.enum(['PENDING', 'PARTIAL', 'PAID']).optional(),
    notes: zod_1.z.string().max(500).optional().nullable(),
});
/** Mark a month paid. Optional amount defaults to the full amount due. */
exports.paySalarySchema = zod_1.z.object({
    amountPaid: zod_1.z.coerce.number().min(0).optional(),
    notes: zod_1.z.string().max(500).optional().nullable(),
});
/**
 * Record a change to a staff member's base monthly salary, if it actually
 * changed. Called from the staff service on create (0 → initial) and on edit.
 * No-ops when old === new so we never log a phantom revision.
 */
async function recordSalaryRevision(companyId, staffId, oldAmount, newAmount, changedById) {
    if (oldAmount === newAmount)
        return;
    await database_1.default.salaryRevision.create({
        data: { companyId, staffId, oldAmount, newAmount, changedById: changedById ?? null },
    });
}
/** Change log for a staff member's base salary, most recent change first. */
async function listSalaryRevisions(companyId, staffId) {
    return database_1.default.salaryRevision.findMany({
        where: { companyId, staffId },
        orderBy: { createdAt: 'desc' },
    });
}
/** Full payroll history for one staff member, most recent month first. */
async function listSalaryForStaff(companyId, staffId) {
    return database_1.default.salaryRecord.findMany({
        where: { companyId, staffId },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
}
/** Every staff member's payroll row for a given month (the payroll board). */
async function listSalaryForMonth(companyId, year, month) {
    return database_1.default.salaryRecord.findMany({
        where: { companyId, year, month },
        include: { staff: { select: { id: true, name: true, phone: true, employmentType: true } } },
        orderBy: { createdAt: 'asc' },
    });
}
function deriveStatus(amountDue, amountPaid) {
    if (amountPaid <= 0)
        return 'PENDING';
    if (amountPaid >= amountDue)
        return 'PAID';
    return 'PARTIAL';
}
async function updateSalary(companyId, id, data) {
    const existing = await database_1.default.salaryRecord.findFirst({ where: { id, companyId } });
    if (!existing)
        throw Object.assign(new Error('Salary record not found'), { status: 404 });
    const amountDue = data.amountDue ?? Number(existing.amountDue);
    const amountPaid = data.amountPaid ?? Number(existing.amountPaid);
    const status = data.status ?? deriveStatus(amountDue, amountPaid);
    return database_1.default.salaryRecord.update({
        where: { id },
        data: {
            amountDue,
            amountPaid,
            status,
            notes: data.notes ?? existing.notes,
            paidAt: status === 'PENDING' ? null : (existing.paidAt ?? new Date()),
        },
    });
}
/** Convenience: settle a month in full (or by a given amount). */
async function paySalary(companyId, id, data) {
    const existing = await database_1.default.salaryRecord.findFirst({ where: { id, companyId } });
    if (!existing)
        throw Object.assign(new Error('Salary record not found'), { status: 404 });
    const amountDue = Number(existing.amountDue);
    const amountPaid = data.amountPaid ?? amountDue;
    const status = deriveStatus(amountDue, amountPaid);
    return database_1.default.salaryRecord.update({
        where: { id },
        data: {
            amountPaid,
            status,
            notes: data.notes ?? existing.notes,
            paidAt: status === 'PENDING' ? null : new Date(),
        },
    });
}
/**
 * Core payroll accrual. For every active PERMANENT staff member with a
 * monthlySalary > 0, ensure a SalaryRecord exists for the given (year, month),
 * snapshotting their current monthlySalary as amountDue. Idempotent: a row that
 * already exists for that staff/month is left untouched (so a re-run — or an
 * admin who already edited the month — is never clobbered).
 *
 * Returns the number of new rows created. Runs across ALL companies (the cron
 * is global); tenant scoping lives on each row via companyId.
 */
async function accrueMonthlySalaries(year, month) {
    const staff = await database_1.default.staff.findMany({
        where: { isActive: true, employmentType: 'PERMANENT', monthlySalary: { gt: 0 } },
        select: { id: true, companyId: true, monthlySalary: true },
    });
    if (staff.length === 0)
        return 0;
    const result = await database_1.default.salaryRecord.createMany({
        data: staff.map((s) => ({
            companyId: s.companyId,
            staffId: s.id,
            year,
            month,
            amountDue: s.monthlySalary,
            status: 'PENDING',
        })),
        skipDuplicates: true, // the @@unique([staffId, year, month]) makes this idempotent
    });
    return result.count;
}
