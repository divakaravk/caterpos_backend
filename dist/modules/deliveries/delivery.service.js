"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listDeliveries = listDeliveries;
exports.createDelivery = createDelivery;
exports.getDeliveryById = getDeliveryById;
exports.updateDelivery = updateDelivery;
exports.updateDeliveryStatus = updateDeliveryStatus;
exports.assignStaff = assignStaff;
exports.getTodayDeliveries = getTodayDeliveries;
const database_1 = __importDefault(require("../../config/database"));
const delivery_schema_1 = require("./delivery.schema");
const deliveryInclude = {
    order: { select: { orderNumber: true, customer: { select: { name: true, phone: true } } } },
    address: true,
};
async function listDeliveries(companyId, filters) {
    const { date, slot, status, staffId, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    const where = { companyId };
    if (slot)
        where.slot = slot;
    if (status)
        where.status = status;
    if (staffId)
        where.assignedStaffId = staffId;
    if (date) {
        const d = new Date(date);
        const start = new Date(d.setHours(0, 0, 0, 0));
        const end = new Date(d.setHours(23, 59, 59, 999));
        where.deliveryDate = { gte: start, lte: end };
    }
    const [deliveries, total] = await Promise.all([
        database_1.default.delivery.findMany({ where, skip, take: limit, orderBy: [{ deliveryDate: 'asc' }, { slot: 'asc' }], include: deliveryInclude }),
        database_1.default.delivery.count({ where }),
    ]);
    return { deliveries, total, page, limit };
}
async function createDelivery(data, companyId) {
    const slotConfig = delivery_schema_1.DELIVERY_SLOTS[data.slot];
    return database_1.default.delivery.create({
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
async function getDeliveryById(id, companyId) {
    const delivery = await database_1.default.delivery.findFirst({ where: { id, companyId }, include: deliveryInclude });
    if (!delivery)
        throw Object.assign(new Error('Delivery not found'), { status: 404 });
    return delivery;
}
async function updateDelivery(id, companyId, data) {
    const slotConfig = data.slot ? delivery_schema_1.DELIVERY_SLOTS[data.slot] : undefined;
    return database_1.default.delivery.update({
        where: { id, companyId },
        data: {
            ...(data.slot ? { slot: data.slot, timeWindowStart: slotConfig.start, timeWindowEnd: slotConfig.end } : {}),
            ...(data.deliveryDate ? { deliveryDate: new Date(data.deliveryDate) } : {}),
            ...(data.addressId ? { addressId: data.addressId } : {}),
            ...(data.deliveryItems !== undefined ? { deliveryItems: data.deliveryItems } : {}),
            ...(data.notes !== undefined ? { notes: data.notes } : {}),
        },
        include: deliveryInclude,
    });
}
async function updateDeliveryStatus(id, companyId, status) {
    const data = { status };
    if (status === 'DISPATCHED')
        data.dispatchedAt = new Date();
    if (status === 'DELIVERED')
        data.deliveredAt = new Date();
    return database_1.default.delivery.update({ where: { id, companyId }, data, include: deliveryInclude });
}
async function assignStaff(id, companyId, staffId) {
    return database_1.default.delivery.update({ where: { id, companyId }, data: { assignedStaffId: staffId }, include: deliveryInclude });
}
async function getTodayDeliveries(companyId) {
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));
    const deliveries = await database_1.default.delivery.findMany({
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
