"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listContractorProfiles = listContractorProfiles;
exports.getContractorProfileById = getContractorProfileById;
exports.createContractorProfile = createContractorProfile;
exports.updateContractorProfile = updateContractorProfile;
exports.toggleContractorProfileActive = toggleContractorProfileActive;
const database_1 = __importDefault(require("../../config/database"));
const PROFILE_INCLUDE = {
    contractorType: { select: { id: true, name: true } },
    workers: { orderBy: { createdAt: 'asc' } },
};
function normalizeWorkers(workers) {
    return (workers ?? [])
        .map((w) => ({
        name: w.name.trim(),
        phone: w.phone?.trim() ? w.phone.trim() : null,
    }))
        .filter((w) => w.name.length > 0);
}
async function assertContractorType(companyId, contractorTypeId) {
    const type = await database_1.default.contractorType.findFirst({
        where: { id: contractorTypeId, companyId, isActive: true },
    });
    if (!type) {
        throw Object.assign(new Error('Contractor type not found'), { status: 404 });
    }
}
async function listContractorProfiles(companyId, opts) {
    const where = { companyId };
    if (!opts?.includeInactive)
        where.isActive = true;
    if (opts?.contractorTypeId)
        where.contractorTypeId = opts.contractorTypeId;
    if (opts?.search) {
        where.OR = [
            { name: { contains: opts.search, mode: 'insensitive' } },
            { phone: { contains: opts.search, mode: 'insensitive' } },
        ];
    }
    return database_1.default.contractorProfile.findMany({
        where,
        orderBy: { name: 'asc' },
        include: PROFILE_INCLUDE,
    });
}
async function getContractorProfileById(companyId, id) {
    const profile = await database_1.default.contractorProfile.findFirst({
        where: { id, companyId },
        include: PROFILE_INCLUDE,
    });
    if (!profile) {
        throw Object.assign(new Error('Contractor not found'), { status: 404 });
    }
    return profile;
}
async function createContractorProfile(companyId, data) {
    await assertContractorType(companyId, data.contractorTypeId);
    const workers = normalizeWorkers(data.workers);
    return database_1.default.$transaction(async (tx) => {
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
async function updateContractorProfile(companyId, id, data) {
    await getContractorProfileById(companyId, id);
    if (data.contractorTypeId) {
        await assertContractorType(companyId, data.contractorTypeId);
    }
    const { workers: rawWorkers, ...profileData } = data;
    return database_1.default.$transaction(async (tx) => {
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
async function toggleContractorProfileActive(companyId, id) {
    const existing = await getContractorProfileById(companyId, id);
    return database_1.default.contractorProfile.update({
        where: { id },
        data: { isActive: !existing.isActive },
        include: PROFILE_INCLUDE,
    });
}
