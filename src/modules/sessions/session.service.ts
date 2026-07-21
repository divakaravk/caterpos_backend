import db from '../../config/database';
import { SessionStatus, OrderStatus } from '../../generated/prisma/enums';
import { UpdateSessionInput } from './session.schema';

// Shared relation graph — matches exactly what the Flutter `OrderSession.fromJson`
// parses (order rollup + location + assigned staff + priced items).
const SESSION_INCLUDE = {
  order: {
    select: {
      orderNumber: true,
      balanceDue: true,
      customer: { select: { name: true, phone: true } },
    },
  },
  address: true,
  venue: true,
  assignedStaff: { select: { id: true, name: true } },
  items: { include: { menuItem: { select: { name: true, foodType: true } } } },
} as const;

// Which operations-board tab a status belongs in. Mirrors the Flutter
// `SessionTabs.of`. CANCELLED maps to null → shown on no tab.
type BoardTab = 'preparation' | 'dispatch' | 'delivery' | 'completed';
const TAB_OF: Record<string, BoardTab | null> = {
  SCHEDULED: 'preparation',
  PREPARING: 'preparation',
  DISPATCHED: 'dispatch',
  OUT_FOR_DELIVERY: 'delivery',
  DELIVERED: 'completed',
  COMPLETED: 'completed',
  CANCELLED: null,
};

// Legal forward moves through the pipeline. CANCELLED is reachable from any
// pre-dispatch state; there is no way back out of a terminal state.
// SCHEDULED→DISPATCHED and DISPATCHED→DELIVERED let a caller skip the
// PREPARING / OUT_FOR_DELIVERY sub-steps (used by the simplified order-detail
// "Dispatch" / "Mark Delivered" buttons); the operations board can still walk
// every intermediate step one at a time. DELIVERED has no manual next step —
// a session is only completed in bulk via `OrderService.completeOrder` once
// the whole order is settled, never one at a time.
const SESSION_TRANSITIONS: Record<string, string[]> = {
  SCHEDULED: ['PREPARING', 'DISPATCHED', 'CANCELLED'],
  PREPARING: ['DISPATCHED', 'CANCELLED'],
  DISPATCHED: ['OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  COMPLETED: [],
  CANCELLED: [],
};

// Timestamp stamped when a session enters each state.
const STATUS_TIMESTAMP: Record<string, string | undefined> = {
  PREPARING: 'preparedAt',
  DISPATCHED: 'dispatchedAt',
  OUT_FOR_DELIVERY: 'outForDeliveryAt',
  DELIVERED: 'deliveredAt',
  COMPLETED: 'completedAt',
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function emptySlots() {
  return { MORNING: [] as any[], AFTERNOON: [] as any[], NIGHT: [] as any[] };
}

export async function getById(id: string, companyId: string) {
  const session = await db.orderSession.findFirst({
    where: { id, companyId },
    include: SESSION_INCLUDE,
  });
  if (!session) throw Object.assign(new Error('Session not found'), { status: 404 });
  return session;
}

/**
 * The operations board for a single day, grouped by tab then by slot:
 *   { preparation: { MORNING:[], AFTERNOON:[], NIGHT:[] }, dispatch: {...}, ... }
 * DELIVERY_STAFF only see sessions assigned to them.
 */
export async function getBoard(companyId: string, dateStr?: string, staffId?: string) {
  const base = dateStr ? new Date(dateStr) : new Date();
  const start = new Date(base);
  start.setHours(0, 0, 0, 0);
  const end = new Date(base);
  end.setHours(23, 59, 59, 999);

  const where: any = {
    companyId,
    eventDate: { gte: start, lte: end },
    status: { not: 'CANCELLED' },
  };
  if (staffId) where.assignedStaffId = staffId;

  const sessions = await db.orderSession.findMany({
    where,
    orderBy: [{ slot: 'asc' }, { eventDate: 'asc' }],
    include: SESSION_INCLUDE,
  });

  const board: Record<BoardTab, ReturnType<typeof emptySlots>> = {
    preparation: emptySlots(),
    dispatch: emptySlots(),
    delivery: emptySlots(),
    completed: emptySlots(),
  };

  for (const s of sessions) {
    const tab = TAB_OF[s.status];
    if (!tab) continue;
    const slot = s.slot as 'MORNING' | 'AFTERNOON' | 'NIGHT';
    board[tab][slot].push(s);
  }

  return board;
}

/**
 * Advances a session through its pipeline (up to DELIVERED — completion is a
 * bulk, order-level operation, see `OrderService.completeOrder`). Stamps the
 * per-state timestamp and rolls the parent order's status along with it
 * (IN_PROGRESS once any session starts, DELIVERED once every session has
 * been handed over).
 */
export async function updateStatus(id: string, companyId: string, newStatus: SessionStatus) {
  const session = await db.orderSession.findFirst({
    where: { id, companyId },
  });
  if (!session) throw Object.assign(new Error('Session not found'), { status: 404 });

  const allowed = SESSION_TRANSITIONS[session.status] ?? [];
  if (!allowed.includes(newStatus)) {
    throw Object.assign(
      new Error(`Cannot change status from ${session.status} to ${newStatus}`),
      { status: 400 },
    );
  }

  // Post-confirmation gate: no session may enter DISPATCHED until its parent
  // order has the contractor recorded AND at least one grocery bill with items.
  if (newStatus === 'DISPATCHED') {
    await assertDispatchReady(session.orderId, companyId);
  }

  const data: any = { status: newStatus };
  const tsField = STATUS_TIMESTAMP[newStatus];
  if (tsField) data[tsField] = new Date();

  await db.orderSession.update({ where: { id }, data });
  await syncOrderStatus(session.orderId, companyId);

  return getById(id, companyId);
}

/**
 * Keeps the parent order's status coherent with its sessions:
 *  - all (non-cancelled) sessions COMPLETED           → order COMPLETED
 *  - all (non-cancelled) sessions DELIVERED/COMPLETED → order DELIVERED
 *  - at least one session past SCHEDULED              → order IN_PROGRESS
 * Never touches DRAFT or CANCELLED orders. Sessions only reach COMPLETED via
 * `OrderService.completeOrder`'s bulk update, which also sets the order to
 * COMPLETED directly — the `allCompleted` branch here just keeps this
 * function correct if that ever changes.
 */
async function syncOrderStatus(orderId: string, companyId: string) {
  const sessions = await db.orderSession.findMany({
    where: { orderId, companyId },
    select: { status: true },
  });
  const active = sessions.filter((s) => s.status !== 'CANCELLED');
  if (active.length === 0) return;

  const order = await db.order.findFirst({
    where: { id: orderId, companyId },
    select: { status: true },
  });
  if (!order || order.status === 'DRAFT' || order.status === 'CANCELLED' || order.status === 'COMPLETED') {
    return;
  }

  const allCompleted = active.every((s) => s.status === 'COMPLETED');
  const allDelivered = active.every((s) => s.status === 'DELIVERED' || s.status === 'COMPLETED');
  const anyStarted = active.some((s) => s.status !== 'SCHEDULED');

  let next: OrderStatus = order.status;
  if (allCompleted) next = 'COMPLETED';
  else if (allDelivered) next = 'DELIVERED';
  else if (anyStarted) next = 'IN_PROGRESS';

  if (next !== order.status) {
    await db.order.update({ where: { id: orderId }, data: { status: next } });
  }
}

/**
 * Enforces the post-confirmation checklist before an order's sessions can be
 * dispatched: the order must have a contractor on file AND at least one grocery
 * bill carrying items. Throws a 400 with an actionable message otherwise.
 */
async function assertDispatchReady(orderId: string, companyId: string) {
  const contractor = await db.contractor.findFirst({
    where: { orderId, companyId },
    select: { id: true },
  });
  if (!contractor) {
    throw Object.assign(
      new Error('Add the contractor details before dispatching this order.'),
      { status: 400 },
    );
  }

  const grocery = await db.groceryBill.findFirst({
    where: { orderId, companyId, items: { some: {} } },
    select: { id: true },
  });
  if (!grocery) {
    throw Object.assign(
      new Error('Upload the grocery bill before dispatching this order.'),
      { status: 400 },
    );
  }
}

export async function assignStaff(id: string, companyId: string, staffId: string) {
  await getById(id, companyId); // 404s if the session isn't in this tenant
  const staff = await db.staff.findFirst({ where: { id: staffId, companyId } });
  if (!staff) throw Object.assign(new Error('Staff member not found'), { status: 404 });

  await db.orderSession.update({ where: { id }, data: { assignedStaffId: staffId } });
  return getById(id, companyId);
}

/**
 * Edits a still-SCHEDULED session. Changing the head count re-derives the
 * per-head rate from the (unchanged) session subtotal. Editing is locked once
 * the session has moved past SCHEDULED.
 */
export async function updateSession(id: string, companyId: string, data: UpdateSessionInput) {
  const session = await db.orderSession.findFirst({ where: { id, companyId } });
  if (!session) throw Object.assign(new Error('Session not found'), { status: 404 });
  if (session.status !== 'SCHEDULED') {
    throw Object.assign(
      new Error('Only scheduled sessions can be edited'),
      { status: 400 },
    );
  }

  const patch: any = {};
  if (data.label !== undefined) patch.label = data.label;
  if (data.eventType !== undefined) patch.eventType = data.eventType;
  if (data.eventDate !== undefined) patch.eventDate = new Date(data.eventDate);
  if (data.slot !== undefined) patch.slot = data.slot;
  if (data.serveTime !== undefined) patch.serveTime = data.serveTime;
  if (data.addressId !== undefined) patch.addressId = data.addressId;
  if (data.venueId !== undefined) patch.venueId = data.venueId;
  if (data.headCount !== undefined) {
    patch.headCount = data.headCount;
    patch.perHeadRate =
      data.headCount > 0 ? round2(Number(session.sessionSubtotal) / data.headCount) : 0;
  }

  await db.orderSession.update({ where: { id }, data: patch });
  return getById(id, companyId);
}
