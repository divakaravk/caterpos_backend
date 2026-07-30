import db from '../../config/database';
import {
  CreateContractorProfileInput,
  UpdateContractorProfileInput,
} from './contractor-profile.schema';

const PROFILE_INCLUDE = {
  contractorType: { select: { id: true, name: true } },
  workers: { orderBy: { createdAt: 'asc' as const } },
} as const;

function normalizeWorkers(
  workers?: { name: string; phone?: string | null }[],
) {
  return (workers ?? [])
    .map((w) => ({
      name: w.name.trim(),
      phone: w.phone?.trim() ? w.phone.trim() : null,
    }))
    .filter((w) => w.name.length > 0);
}

async function assertContractorType(companyId: string, contractorTypeId: string) {
  const type = await db.contractorType.findFirst({
    where: { id: contractorTypeId, companyId, isActive: true },
  });
  if (!type) {
    throw Object.assign(new Error('Contractor type not found'), { status: 404 });
  }
}

export async function listContractorProfiles(
  companyId: string,
  opts?: { contractorTypeId?: string; search?: string; includeInactive?: boolean },
) {
  const where: Record<string, unknown> = { companyId };
  if (!opts?.includeInactive) where.isActive = true;
  if (opts?.contractorTypeId) where.contractorTypeId = opts.contractorTypeId;
  if (opts?.search) {
    where.OR = [
      { name: { contains: opts.search, mode: 'insensitive' as const } },
      { phone: { contains: opts.search, mode: 'insensitive' as const } },
    ];
  }
  return db.contractorProfile.findMany({
    where,
    orderBy: { name: 'asc' },
    include: PROFILE_INCLUDE,
  });
}

export async function getContractorProfileById(companyId: string, id: string) {
  const profile = await db.contractorProfile.findFirst({
    where: { id, companyId },
    include: PROFILE_INCLUDE,
  });
  if (!profile) {
    throw Object.assign(new Error('Contractor not found'), { status: 404 });
  }
  return profile;
}

export async function createContractorProfile(
  companyId: string,
  data: CreateContractorProfileInput,
) {
  await assertContractorType(companyId, data.contractorTypeId);
  const workers = normalizeWorkers(data.workers);

  return db.$transaction(async (tx) => {
    const profile = await tx.contractorProfile.create({
      data: {
        companyId,
        contractorTypeId: data.contractorTypeId,
        name: data.name,
        phone: data.phone,
        altPhone: data.altPhone ?? null,
        isActive: data.isActive ?? true,
      },
    });

    if (workers.length > 0) {
      await tx.contractorProfileWorker.createMany({
        data: workers.map((w) => ({
          companyId,
          profileId: profile.id,
          name: w.name,
          phone: w.phone,
        })),
      });
    }

    return tx.contractorProfile.findFirst({
      where: { id: profile.id },
      include: PROFILE_INCLUDE,
    });
  });
}

export async function updateContractorProfile(
  companyId: string,
  id: string,
  data: UpdateContractorProfileInput,
) {
  await getContractorProfileById(companyId, id);
  if (data.contractorTypeId) {
    await assertContractorType(companyId, data.contractorTypeId);
  }

  const { workers: rawWorkers, ...profileData } = data;

  return db.$transaction(async (tx) => {
    await tx.contractorProfile.update({
      where: { id },
      data: profileData,
    });

    if (rawWorkers !== undefined) {
      const workers = normalizeWorkers(rawWorkers);
      await tx.contractorProfileWorker.deleteMany({ where: { profileId: id } });
      if (workers.length > 0) {
        await tx.contractorProfileWorker.createMany({
          data: workers.map((w) => ({
            companyId,
            profileId: id,
            name: w.name,
            phone: w.phone,
          })),
        });
      }
    }

    return tx.contractorProfile.findFirst({
      where: { id },
      include: PROFILE_INCLUDE,
    });
  });
}

export async function toggleContractorProfileActive(companyId: string, id: string) {
  const existing = await getContractorProfileById(companyId, id);
  return db.contractorProfile.update({
    where: { id },
    data: { isActive: !existing.isActive },
    include: PROFILE_INCLUDE,
  });
}
