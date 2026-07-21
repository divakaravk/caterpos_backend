import db from '../../config/database';
import { CreateVenueInput } from './venue.schema';

export async function listVenues(companyId: string, search?: string) {
  const where: any = { companyId };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' as const } },
      { city: { contains: search, mode: 'insensitive' as const } },
    ];
  }
  return db.venue.findMany({ where, orderBy: { name: 'asc' } });
}

export async function createVenue(companyId: string, data: CreateVenueInput) {
  return db.venue.create({ data: { ...data, companyId } });
}

export async function getVenueById(companyId: string, id: string) {
  const venue = await db.venue.findFirst({ where: { id, companyId } });
  if (!venue) {
    const err: any = new Error('Venue not found');
    err.status = 404;
    throw err;
  }
  return venue;
}

export async function updateVenue(companyId: string, id: string, data: Partial<CreateVenueInput>) {
  // Guard tenant ownership before mutating (update-by-id alone ignores companyId).
  await getVenueById(companyId, id);
  return db.venue.update({ where: { id }, data });
}

export async function toggleActive(companyId: string, id: string) {
  const venue = await getVenueById(companyId, id);
  return db.venue.update({ where: { id }, data: { isActive: !venue.isActive } });
}
