"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCustomers = listCustomers;
exports.createCustomer = createCustomer;
exports.getCustomerById = getCustomerById;
exports.updateCustomer = updateCustomer;
exports.addAddress = addAddress;
exports.updateAddress = updateAddress;
const database_1 = __importDefault(require("../../config/database"));
async function listCustomers(companyId, search, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = { companyId };
    if (search) {
        where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search } },
        ];
    }
    const [rows, total] = await Promise.all([
        database_1.default.customer.findMany({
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
        database_1.default.customer.count({ where }),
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
async function createCustomer(companyId, data) {
    return database_1.default.customer.create({ data: { ...data, companyId } });
}
async function getCustomerById(companyId, id) {
    const customer = await database_1.default.customer.findFirst({
        where: { id, companyId },
        include: {
            addresses: true,
            orders: { orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, orderNumber: true, eventTypes: true, status: true, totalAmount: true, balanceDue: true } },
        },
    });
    if (!customer) {
        const err = new Error('Customer not found');
        err.status = 404;
        throw err;
    }
    return customer;
}
async function updateCustomer(companyId, id, data) {
    return database_1.default.customer.update({ where: { id, companyId }, data });
}
async function addAddress(companyId, customerId, data) {
    if (data.isDefault) {
        await database_1.default.address.updateMany({ where: { customerId, companyId }, data: { isDefault: false } });
    }
    return database_1.default.address.create({ data: { ...data, customerId, companyId } });
}
async function updateAddress(companyId, customerId, addressId, data) {
    if (data.isDefault) {
        await database_1.default.address.updateMany({ where: { customerId, companyId }, data: { isDefault: false } });
    }
    return database_1.default.address.update({ where: { id: addressId, companyId }, data });
}
