import { z } from 'zod';
import db from '../../config/database';

/**
 * Update a single monthly payroll row — used by an admin to settle a month:
 * adjust the amount due (e.g. a one-off deduction/bonus), record how much was
 * paid, add a note. `status` and `paidAt` are derived from amountPaid vs
 * amountDue unless explicitly provided.
 */
export const updateSalarySchema = z.object({
  amountDue: z.coerce.number().min(0).optional(),
  amountPaid: z.coerce.number().min(0).optional(),
  status: z.enum(['PENDING', 'PARTIAL', 'PAID']).optional(),
  notes: z.string().max(500).optional().nullable(),
});

/** Mark a month paid. Optional amount defaults to the full amount due. */
export const paySalarySchema = z.object({
  amountPaid: z.coerce.number().min(0).optional(),
  notes: z.string().max(500).optional().nullable(),
});

/**
 * Record a change to a staff member's base monthly salary, if it actually
 * changed. Called from the staff service on create (0 → initial) and on edit.
 * No-ops when old === new so we never log a phantom revision.
 */
export async function recordSalaryRevision(
  companyId: string,
  staffId: string,
  oldAmount: number,
  newAmount: number,
  changedById?: string | null,
): Promise<void> {
  if (oldAmount === newAmount) return;
  await db.salaryRevision.create({
    data: { companyId, staffId, oldAmount, newAmount, changedById: changedById ?? null },
  });
}

/** Change log for a staff member's base salary, most recent change first. */
export async function listSalaryRevisions(companyId: string, staffId: string) {
  return db.salaryRevision.findMany({
    where: { companyId, staffId },
    orderBy: { createdAt: 'desc' },
  });
}

/** Full payroll history for one staff member, most recent month first. */
export async function listSalaryForStaff(companyId: string, staffId: string) {
  return db.salaryRecord.findMany({
    where: { companyId, staffId },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });
}

/** Every staff member's payroll row for a given month (the payroll board). */
export async function listSalaryForMonth(companyId: string, year: number, month: number) {
  return db.salaryRecord.findMany({
    where: { companyId, year, month },
    include: { staff: { select: { id: true, name: true, phone: true, employmentType: true } } },
    orderBy: { createdAt: 'asc' },
  });
}

function deriveStatus(amountDue: number, amountPaid: number): 'PENDING' | 'PARTIAL' | 'PAID' {
  if (amountPaid <= 0) return 'PENDING';
  if (amountPaid >= amountDue) return 'PAID';
  return 'PARTIAL';
}

export async function updateSalary(
  companyId: string,
  id: string,
  data: z.infer<typeof updateSalarySchema>,
) {
  const existing = await db.salaryRecord.findFirst({ where: { id, companyId } });
  if (!existing) throw Object.assign(new Error('Salary record not found'), { status: 404 });

  const amountDue = data.amountDue ?? Number(existing.amountDue);
  const amountPaid = data.amountPaid ?? Number(existing.amountPaid);
  const status = data.status ?? deriveStatus(amountDue, amountPaid);

  return db.salaryRecord.update({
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
export async function paySalary(
  companyId: string,
  id: string,
  data: z.infer<typeof paySalarySchema>,
) {
  const existing = await db.salaryRecord.findFirst({ where: { id, companyId } });
  if (!existing) throw Object.assign(new Error('Salary record not found'), { status: 404 });

  const amountDue = Number(existing.amountDue);
  const amountPaid = data.amountPaid ?? amountDue;
  const status = deriveStatus(amountDue, amountPaid);

  return db.salaryRecord.update({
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
export async function accrueMonthlySalaries(year: number, month: number): Promise<number> {
  const staff = await db.staff.findMany({
    where: { isActive: true, employmentType: 'PERMANENT', monthlySalary: { gt: 0 } },
    select: { id: true, companyId: true, monthlySalary: true },
  });

  if (staff.length === 0) return 0;

  const result = await db.salaryRecord.createMany({
    data: staff.map((s) => ({
      companyId: s.companyId,
      staffId: s.id,
      year,
      month,
      amountDue: s.monthlySalary,
      status: 'PENDING' as const,
    })),
    skipDuplicates: true, // the @@unique([staffId, year, month]) makes this idempotent
  });

  return result.count;
}
