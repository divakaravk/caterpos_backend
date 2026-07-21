import db from '../../config/database';
import { CreateDeliveryInput, DELIVERY_SLOTS } from './delivery.schema';

const deliveryInclude = {
  order: { select: { orderNumber: true, customer: { select: { name: true, phone: true } } } },
  address: true,
} as const;

export async function listDeliveries(companyId: string, filters: {
  date?: string;
  slot?: string;
  status?: string;
  staffId?: string;
  page?: number;
  limit?: number;
}) {
  const { date, slot, status, staffId, page = 1, limit = 20 } = filters;
  const skip = (page - 1) * limit;

  const where: any = { companyId };
  if (slot) where.slot = slot;
  if (status) where.status = status;
  if (staffId) where.assignedStaffId = staffId;
  if (date) {
    const d = new Date(date);
    const start = new Date(d.setHours(0, 0, 0, 0));
    const end = new Date(d.setHours(23, 59, 59, 999));
    where.deliveryDate = { gte: start, lte: end };
  }

  const [deliveries, total] = await Promise.all([
    db.delivery.findMany({ where, skip, take: limit, orderBy: [{ deliveryDate: 'asc' }, { slot: 'asc' }], include: deliveryInclude }),
    db.delivery.count({ where }),
  ]);

  return { deliveries, total, page, limit };
}

export async function createDelivery(data: CreateDeliveryInput, companyId: string) {
  const slotConfig = DELIVERY_SLOTS[data.slot];
  return db.delivery.create({
    data: {
      companyId,
      orderId: data.orderId,
      slot: data.slot,
      deliveryDate: new Date(data.deliveryDate),
      timeWindowStart: slotConfig.start,
      timeWindowEnd: slotConfig.end,
      addressId: data.addressId,
      deliveryItems: data.deliveryItems,
      notes: data.notes,
    },
    include: deliveryInclude,
  });
}

export async function getDeliveryById(id: string, companyId: string) {
  const delivery = await db.delivery.findFirst({ where: { id, companyId }, include: deliveryInclude });
  if (!delivery) throw Object.assign(new Error('Delivery not found'), { status: 404 });
  return delivery;
}

export async function updateDelivery(id: string, companyId: string, data: Partial<CreateDeliveryInput>) {
  const slotConfig = data.slot ? DELIVERY_SLOTS[data.slot] : undefined;
  return db.delivery.update({
    where: { id, companyId },
    data: {
      ...(data.slot ? { slot: data.slot, timeWindowStart: slotConfig!.start, timeWindowEnd: slotConfig!.end } : {}),
      ...(data.deliveryDate ? { deliveryDate: new Date(data.deliveryDate) } : {}),
      ...(data.addressId ? { addressId: data.addressId } : {}),
      ...(data.deliveryItems !== undefined ? { deliveryItems: data.deliveryItems } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
    },
    include: deliveryInclude,
  });
}

export async function updateDeliveryStatus(id: string, companyId: string, status: 'SCHEDULED' | 'DISPATCHED' | 'DELIVERED') {
  const data: any = { status };
  if (status === 'DISPATCHED') data.dispatchedAt = new Date();
  if (status === 'DELIVERED') data.deliveredAt = new Date();
  return db.delivery.update({ where: { id, companyId }, data, include: deliveryInclude });
}

export async function assignStaff(id: string, companyId: string, staffId: string) {
  return db.delivery.update({ where: { id, companyId }, data: { assignedStaffId: staffId }, include: deliveryInclude });
}

export async function getTodayDeliveries(companyId: string) {
  const today = new Date();
  const start = new Date(today.setHours(0, 0, 0, 0));
  const end = new Date(today.setHours(23, 59, 59, 999));

  const deliveries = await db.delivery.findMany({
    where: { companyId, deliveryDate: { gte: start, lte: end } },
    orderBy: { slot: 'asc' },
    include: {
      ...deliveryInclude,
      order: {
        include: {
          customer: { select: { name: true, phone: true } },
          orderItems: { include: { menuItem: { select: { name: true, unitType: true } } } },
        },
      },
    },
  });

  return {
    MORNING: deliveries.filter((d) => d.slot === 'MORNING'),
    AFTERNOON: deliveries.filter((d) => d.slot === 'AFTERNOON'),
    NIGHT: deliveries.filter((d) => d.slot === 'NIGHT'),
  };
}
