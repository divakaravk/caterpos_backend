import db from '../../config/database';
import { CreateOrderInput, ReviseOrderInput } from './order.schema';
import { OrderStatus } from '../../generated/prisma/enums';
import { currentYearMonth } from '../../utils/dateHelpers';

// Order-level lifecycle. The per-service operational pipeline (PREPARING,
// DISPATCHED, DELIVERED…) now lives on OrderSession, not here.
//
// IN_PROGRESS and DELIVERED are *derived*, not set by hand: `syncOrderStatus`
// (in sessions/session.service) rolls the order to IN_PROGRESS once any
// session starts and to DELIVERED once EVERY non-cancelled session has been
// handed over. COMPLETED is the one manual move here — `completeOrder` below
// checks the *whole order's* balance once, in one shot, rather than gating
// each session's completion on its own. So besides confirming and cancelling,
// completing is the only other manual order-level move — you still can't
// close an order out from under its still-undelivered or unsettled sessions.
const STATUS_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CANCELLED'],
  IN_PROGRESS: ['CANCELLED'],
  DELIVERED: ['CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

// Shared relation graph so every response matches what the Flutter Order model
// (customer + sessions[items] + payments) parses.
const ORDER_INCLUDE = {
  customer: { select: { id: true, name: true, phone: true } },
  createdBy: { select: { id: true, name: true } },
  payments: { orderBy: { paidAt: 'asc' as const } },
  sessions: {
    orderBy: { eventDate: 'asc' as const },
    include: {
      address: true,
      venue: true,
      assignedStaff: { select: { id: true, name: true } },
      items: { include: { menuItem: { select: { name: true, foodType: true } } } },
    },
  },
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

async function generateOrderNumber(companyId: string): Promise<string> {
  const yearMonth = currentYearMonth();
  const lastOrder = await db.order.findFirst({
    where: { companyId, orderNumber: { startsWith: `CAT-${yearMonth}` } },
    orderBy: { createdAt: 'desc' },
  });
  const lastSeq = lastOrder ? parseInt(lastOrder.orderNumber.split('-')[2] ?? '0') : 0;
  return `CAT-${yearMonth}-${String(lastSeq + 1).padStart(4, '0')}`;
}

export async function listOrders(companyId: string, filters: {
  status?: string;
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}) {
  const { status, customerId, dateFrom, dateTo, page = 1, limit = 20 } = filters;
  const skip = (page - 1) * limit;

  const where: any = { companyId };
  if (status) where.status = status;
  if (customerId) where.customerId = customerId;
  // eventDate moved onto sessions — filter orders that own a session in range.
  if (dateFrom || dateTo) {
    where.sessions = { some: { eventDate: {
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo) } : {}),
    } } };
  }

  const [orders, total] = await Promise.all([
    db.order.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, include: ORDER_INCLUDE }),
    db.order.count({ where }),
  ]);

  return { orders, total, page, limit };
}

export async function getOrderById(companyId: string, id: string) {
  const order = await db.order.findFirst({ where: { id, companyId }, include: ORDER_INCLUDE });
  if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
  return order;
}

// Shared session-building + money math for create AND revise, so the two can
// never drift. Snapshots every referenced dish (name + food type, zeroed
// per-item money — pricing is per plate) and rolls up order-level totals. Does
// NOT touch advance/balance (those differ between create and revise).
async function buildSessionsAndTotals(
  companyId: string,
  data: Pick<CreateOrderInput, 'sessions' | 'taxPercent' | 'serviceCharge' | 'extraCharges'>,
) {
  const allMenuItemIds = [...new Set(data.sessions.flatMap((s) => s.items.map((i) => i.menuItemId)))];
  const menuItems = await db.menuItem.findMany({
    where: { id: { in: allMenuItemIds }, companyId },
    select: { id: true, name: true, foodType: true },
  });
  const menuById = new Map(menuItems.map((m) => [m.id, m]));

  let orderSubtotal = 0;
  const sessionsData = data.sessions.map((s) => {
    const items = s.items.map((item) => {
      const menuItem = menuById.get(item.menuItemId);
      if (!menuItem) throw Object.assign(new Error(`Menu item ${item.menuItemId} not found`), { status: 404 });
      return {
        companyId,
        menuItemId: item.menuItemId,
        foodType: menuItem.foodType,
        unitType: 'PER_PERSON' as const, // nominal — pricing is per plate, not per dish
        nameSnapshot: menuItem.name,
        quantity: 1,
        unitPrice: 0,
        totalPrice: 0,
        notes: item.notes ?? null,
      };
    });
    const perHeadRate = round2(s.perHeadRate ?? 0);
    const sessionSubtotal = round2(perHeadRate * s.headCount);
    orderSubtotal += sessionSubtotal;
    return {
      companyId,
      label: s.label ?? null,
      eventType: s.eventType,
      eventDate: new Date(s.eventDate),
      slot: s.slot,
      serveTime: s.serveTime ?? null,
      headCount: s.headCount,
      addressId: s.addressId ?? null,
      venueId: s.venueId ?? null,
      perHeadRate,
      sessionSubtotal,
      items: { create: items },
    };
  });

  orderSubtotal = round2(orderSubtotal);
  const taxPercent = data.taxPercent ?? 0;
  const taxAmount = round2((orderSubtotal * taxPercent) / 100);
  const serviceCharge = round2(data.serviceCharge ?? 0);
  const extraCharges = round2(data.extraCharges ?? 0);
  const totalAmount = round2(orderSubtotal + taxAmount + serviceCharge + extraCharges);

  return { sessionsData, orderSubtotal, taxPercent, taxAmount, serviceCharge, extraCharges, totalAmount };
}

export async function createOrder(companyId: string, data: CreateOrderInput, createdById: string) {
  const { sessionsData, orderSubtotal, taxPercent, taxAmount, serviceCharge, extraCharges, totalAmount } =
    await buildSessionsAndTotals(companyId, data);
  const advancePaid = round2(data.advance?.amount ?? 0);
  const balanceDue = round2(totalAmount - advancePaid);

  const orderNumber = await generateOrderNumber(companyId);

  // 4. One transactional write: order + sessions + items (+ advance payment).
  const created = await db.order.create({
    data: {
      companyId,
      orderNumber,
      customerId: data.customerId,
      eventTypes: data.eventTypes ?? [],
      notes: data.notes ?? null,
      subtotal: orderSubtotal,
      taxPercent,
      taxAmount,
      serviceCharge,
      extraCharges,
      totalAmount,
      advancePaid,
      balanceDue,
      createdById,
      sessions: { create: sessionsData },
      ...(data.advance
        ? {
            payments: {
              create: {
                companyId,
                amount: round2(data.advance.amount),
                method: data.advance.method,
                paymentType: 'ADVANCE',
                referenceNumber: data.advance.referenceNumber ?? null,
                notes: data.advance.notes ?? null,
                isVerified: true,
                verifiedById: createdById,
              },
            },
          }
        : {}),
    },
    include: ORDER_INCLUDE,
  });

  return created;
}

/**
 * Full re-edit of an order from the wizard (sessions + dishes + rates + charges).
 * Only permitted while the order hasn't started its operational pipeline: status
 * must be DRAFT or CONFIRMED and EVERY session still SCHEDULED. That guard means
 * the delete+recreate below can never orphan a dispatched/delivered/settled
 * session. Payments are untouched (they reference the order, not its sessions);
 * balanceDue is recomputed from the preserved advancePaid. Status and
 * orderNumber are unchanged.
 */
export async function reviseOrder(companyId: string, id: string, data: ReviseOrderInput) {
  const order = await db.order.findFirst({
    where: { id, companyId },
    include: { sessions: { select: { status: true } } },
  });
  if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });

  if (order.status !== 'DRAFT' && order.status !== 'CONFIRMED') {
    throw Object.assign(
      new Error('Only draft or confirmed orders can be edited.'),
      { status: 400 },
    );
  }
  if (!order.sessions.every((s) => s.status === 'SCHEDULED')) {
    throw Object.assign(
      new Error("This order has already started dispatch and can't be fully edited."),
      { status: 400 },
    );
  }

  const { sessionsData, orderSubtotal, taxPercent, taxAmount, serviceCharge, extraCharges, totalAmount } =
    await buildSessionsAndTotals(companyId, data);
  const advancePaid = round2(Number(order.advancePaid));
  const balanceDue = round2(totalAmount - advancePaid);

  await db.$transaction([
    // SessionItems cascade-delete with their session (schema onDelete: Cascade).
    db.orderSession.deleteMany({ where: { orderId: id, companyId } }),
    db.order.update({
      where: { id },
      data: {
        customerId: data.customerId,
        eventTypes: data.eventTypes ?? [],
        notes: data.notes ?? null,
        subtotal: orderSubtotal,
        taxPercent,
        taxAmount,
        serviceCharge,
        extraCharges,
        totalAmount,
        balanceDue,
        sessions: { create: sessionsData },
      },
    }),
  ]);

  return db.order.findFirst({ where: { id, companyId }, include: ORDER_INCLUDE });
}

export async function updateOrderStatus(companyId: string, id: string, newStatus: OrderStatus) {
  const order = await db.order.findFirst({ where: { id, companyId } });
  if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });

  const allowed = STATUS_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(newStatus)) {
    throw Object.assign(new Error(`Cannot transition from ${order.status} to ${newStatus}`), { status: 400 });
  }

  await db.order.update({ where: { id }, data: { status: newStatus } });
  return getOrderById(companyId, id);
}

/**
 * The order-level "Complete & Close": settles every session in one shot
 * instead of asking for payment session-by-session. Only legal once every
 * non-cancelled session has been DELIVERED and the order's balance is fully
 * paid — this is the single point where money is checked, at the very end,
 * for the whole order (morning/afternoon/night sessions included).
 */
export async function completeOrder(companyId: string, id: string) {
  const order = await db.order.findFirst({
    where: { id, companyId },
    include: { sessions: { select: { status: true } } },
  });
  if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });

  const active = order.sessions.filter((s) => s.status !== 'CANCELLED');
  const allDelivered =
    active.length > 0 && active.every((s) => s.status === 'DELIVERED' || s.status === 'COMPLETED');
  if (!allDelivered) {
    throw Object.assign(
      new Error('Every session must be delivered before the order can be completed.'),
      { status: 400 },
    );
  }

  if (Number(order.balanceDue) > 0) {
    throw Object.assign(
      new Error(
        `Balance of ₹${Number(order.balanceDue).toFixed(2)} is still due. ` +
          `Settle the payment before completing this order.`,
      ),
      { status: 400 },
    );
  }

  const contractor = await db.contractor.findFirst({
    where: { orderId: id, companyId },
    select: { agreedAmount: true },
  });
  if (!contractor) {
    throw Object.assign(
      new Error('Record the contractor for this order before completing it.'),
      { status: 400 },
    );
  }
  if (Number(contractor.agreedAmount) <= 0) {
    throw Object.assign(
      new Error(
        'Enter the contractor salary for this order before completing it.',
      ),
      { status: 400 },
    );
  }

  await db.$transaction([
    db.orderSession.updateMany({
      where: { orderId: id, status: 'DELIVERED' },
      data: { status: 'COMPLETED', completedAt: new Date() },
    }),
    db.order.update({ where: { id }, data: { status: 'COMPLETED' } }),
  ]);

  return getOrderById(companyId, id);
}
