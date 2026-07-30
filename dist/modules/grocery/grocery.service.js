"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listForOrder = listForOrder;
exports.createForOrder = createForOrder;
exports.getBill = getBill;
exports.deleteBill = deleteBill;
exports.costSummaryForOrder = costSummaryForOrder;
const database_1 = __importDefault(require("../../config/database"));
const s3_1 = require("../../config/s3");
const BILL_INCLUDE = {
    supplier: {
        include: { supplierType: { select: { id: true, name: true } } },
    },
    items: { orderBy: { createdAt: 'asc' } },
};
async function assertOrder(orderId, companyId) {
    const order = await database_1.default.order.findFirst({
        where: { id: orderId, companyId },
        select: { id: true },
    });
    if (!order)
        throw Object.assign(new Error('Order not found'), { status: 404 });
}
function round2(n) {
    return Math.round(n * 100) / 100;
}
/**
 * Uploads a base64 bill image to S3 when configured and returns its URL, else
 * null. OCR happens on the device, so the image is only proof/reference — a
 * missing S3 config degrades to "items only" rather than failing the request.
 */
async function uploadImage(companyId, orderId, base64, name) {
    if (!base64 || !(0, s3_1.isS3Configured)())
        return null;
    // Accept both raw base64 and data URLs ("data:image/jpeg;base64,....").
    const match = base64.match(/^data:(.+);base64,(.*)$/);
    const contentType = match ? match[1] : 'image/jpeg';
    const payload = match ? match[2] : base64;
    const buffer = Buffer.from(payload, 'base64');
    const ext = name && name.includes('.')
        ? name.split('.').pop()
        : contentType.split('/')[1] || 'jpg';
    const key = `grocery/${companyId}/${orderId}/${Date.now()}.${ext}`;
    const result = await s3_1.s3
        .upload({ Bucket: s3_1.S3_BUCKET, Key: key, Body: buffer, ContentType: contentType })
        .promise();
    return result.Location;
}
async function listForOrder(orderId, companyId) {
    await assertOrder(orderId, companyId);
    return database_1.default.groceryBill.findMany({
        where: { orderId, companyId },
        orderBy: { createdAt: 'desc' },
        include: BILL_INCLUDE,
    });
}
async function createForOrder(orderId, companyId, data) {
    await assertOrder(orderId, companyId);
    const items = data.items.filter((i) => i.name.trim().length > 0);
    if (items.length === 0) {
        throw Object.assign(new Error('Add at least one item'), { status: 400 });
    }
    // Prefer the bill's printed grand total (read from the bill); fall back to
    // the sum of the line items when it wasn't provided.
    const itemsSum = items.reduce((sum, i) => sum + (i.cost ?? 0), 0);
    const total = round2(data.totalAmount != null && data.totalAmount > 0 ? data.totalAmount : itemsSum);
    const imageUrl = await uploadImage(companyId, orderId, data.imageBase64, data.imageName);
    let supplierId = data.supplierId ?? null;
    let vendorName = data.vendorName ?? null;
    if (supplierId) {
        const supplier = await database_1.default.supplier.findFirst({
            where: { id: supplierId, companyId, isActive: true },
        });
        if (!supplier) {
            throw Object.assign(new Error('Supplier not found'), { status: 404 });
        }
        vendorName = supplier.name;
    }
    return database_1.default.groceryBill.create({
        data: {
            orderId,
            companyId,
            supplierId,
            vendorName,
            imageUrl,
            totalAmount: total,
            items: {
                create: items.map((i) => ({
                    companyId,
                    name: i.name,
                    quantity: i.quantity ?? null,
                    cost: i.cost ?? 0,
                })),
            },
        },
        include: BILL_INCLUDE,
    });
}
async function getBill(orderId, companyId, billId) {
    await assertOrder(orderId, companyId);
    const bill = await database_1.default.groceryBill.findFirst({
        where: { id: billId, orderId, companyId },
        include: BILL_INCLUDE,
    });
    if (!bill)
        throw Object.assign(new Error('Grocery bill not found'), { status: 404 });
    return bill;
}
async function deleteBill(orderId, companyId, billId) {
    await assertOrder(orderId, companyId);
    const bill = await database_1.default.groceryBill.findFirst({
        where: { id: billId, orderId, companyId },
        select: { id: true },
    });
    if (!bill)
        throw Object.assign(new Error('Grocery bill not found'), { status: 404 });
    await database_1.default.groceryBill.delete({ where: { id: billId } });
    return { success: true };
}
/** Aggregated contractor labour + grocery spend for an order. */
async function costSummaryForOrder(orderId, companyId) {
    await assertOrder(orderId, companyId);
    const [contractor, bills] = await Promise.all([
        database_1.default.contractor.findFirst({
            where: { orderId, companyId },
            select: {
                id: true,
                name: true,
                agreedAmount: true,
                amountPaid: true,
                paymentStatus: true,
            },
        }),
        database_1.default.groceryBill.findMany({
            where: { orderId, companyId },
            select: { totalAmount: true },
        }),
    ]);
    const groceryTotal = round2(bills.reduce((sum, b) => sum + Number(b.totalAmount), 0));
    const contractorAgreed = round2(Number(contractor?.agreedAmount ?? 0));
    const contractorPaid = round2(Number(contractor?.amountPaid ?? 0));
    return {
        contractor: contractor
            ? {
                id: contractor.id,
                name: contractor.name,
                agreedAmount: contractorAgreed,
                amountPaid: contractorPaid,
                balanceDue: round2(Math.max(0, contractorAgreed - contractorPaid)),
                paymentStatus: contractor.paymentStatus,
            }
            : null,
        groceryBillCount: bills.length,
        groceryTotal,
        operationalCostTotal: round2(contractorAgreed + groceryTotal),
    };
}
