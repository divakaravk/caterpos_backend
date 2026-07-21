import { z } from 'zod';
import { Role } from '../../generated/prisma/enums';
import db from '../../config/database';
import { recordSalaryRevision } from '../salary/salary.service';

export const createStaffSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(/^\+?[0-9]{10,13}$/),
  role: z.nativeEnum(Role),
  categoryId: z.string().uuid().optional().nullable(),
  // Payroll: PERMANENT staff accrue monthlySalary automatically each month;
  // TEMPORARY staff are paid manually and skipped by the accrual cron.
  employmentType: z.enum(['PERMANENT', 'TEMPORARY']).optional(),
  monthlySalary: z.coerce.number().min(0).optional(),
});

export const updateStaffSchema = createStaffSchema.partial();

export async function listStaff(companyId: string) {
  return db.staff.findMany({
    where: { companyId },
    orderBy: { createdAt: 'desc' },
    include: { category: { select: { id: true, name: true } } },
    omit: { fcmToken: true },
  });
}

export async function createStaff(
  companyId: string,
  data: z.infer<typeof createStaffSchema>,
  changedById?: string | null,
) {
  const staff = await db.staff.create({ data: { ...data, companyId } });
  // Seed the revision log with the starting salary so the timeline is complete.
  await recordSalaryRevision(companyId, staff.id, 0, Number(staff.monthlySalary), changedById);
  return staff;
}

export async function updateStaff(
  companyId: string,
  id: string,
  data: z.infer<typeof updateStaffSchema>,
  changedById?: string | null,
) {
  // Read the current salary first so a change can be captured in the audit log.
  const existing = await db.staff.findFirst({
    where: { id, companyId },
    select: { monthlySalary: true },
  });
  const updated = await db.staff.update({ where: { id, companyId }, data });
  if (existing && data.monthlySalary !== undefined) {
    await recordSalaryRevision(
      companyId,
      id,
      Number(existing.monthlySalary),
      Number(updated.monthlySalary),
      changedById,
    );
  }
  return updated;
}

export async function setStaffActive(companyId: string, id: string, isActive: boolean) {
  return db.staff.update({ where: { id, companyId }, data: { isActive } });
}

/**
 * Unbind a staff member's device so they can log in from a new phone. Used when
 * a user changes/loses their device — device-bound login blocks them until an
 * admin clears the binding here.
 */
export async function resetStaffDevice(companyId: string, id: string) {
  return db.staff.update({ where: { id, companyId }, data: { deviceId: null } });
}
