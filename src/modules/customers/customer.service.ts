import db from '../../config/database';
import { CreateCustomerInput, CreateAddressInput } from './customer.schema';

export async function listCustomers(companyId: string, search?: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const where: any = { companyId };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' as const } },
      { phone: { contains: search } },
    ];
  }

  const [rows, total] = await Promise.all([
    db.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { orders: true } },
        // Latest order + its earliest session date, so the Clients list can group
        // clients by booking status (Draft / Confirmed) and show the event date.
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            eventTypes: true,
            sessions: { orderBy: { eventDate: 'asc' }, take: 1, select: { eventDate: true } },
          },
        },
      },
    }),
    db.customer.count({ where }),
  ]);

  // Flatten the single latest order into a compact `latestOrder` field and drop
  // the raw `orders` array so the list payload stays small.
  const customers = rows.map(({ orders, ...c }) => {
    const o = orders[0];
    return {
      ...c,
      latestOrder: o
        ? {
            id: o.id,
            orderNumber: o.orderNumber,
            status: o.status,
            eventTypes: o.eventTypes,
            eventDate: o.sessions[0]?.eventDate ?? null,
          }
        : null,
    };
  });

  return { customers, total, page, limit };
}

export async function createCustomer(companyId: string, data: CreateCustomerInput) {
  return db.customer.create({ data: { ...data, companyId } });
}

export async function getCustomerById(companyId: string, id: string) {
  const customer = await db.customer.findFirst({
    where: { id, companyId },
    include: {
      addresses: true,
      orders: { orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, orderNumber: true, eventTypes: true, status: true, totalAmount: true, balanceDue: true } },
    },
  });
  if (!customer) {
    const err: any = new Error('Customer not found');
    err.status = 404;
    throw err;
  }
  return customer;
}

export async function updateCustomer(companyId: string, id: string, data: Partial<CreateCustomerInput>) {
  return db.customer.update({ where: { id, companyId }, data });
}

export async function addAddress(companyId: string, customerId: string, data: CreateAddressInput) {
  if (data.isDefault) {
    await db.address.updateMany({ where: { customerId, companyId }, data: { isDefault: false } });
  }
  return db.address.create({ data: { ...data, customerId, companyId } });
}

export async function updateAddress(companyId: string, customerId: string, addressId: string, data: Partial<CreateAddressInput>) {
  if (data.isDefault) {
    await db.address.updateMany({ where: { customerId, companyId }, data: { isDefault: false } });
  }
  return db.address.update({ where: { id: addressId, companyId }, data });
}
