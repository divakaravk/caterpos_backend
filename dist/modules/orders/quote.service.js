"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateQuote = calculateQuote;
function calculateQuote(input) {
    const breakdown = input.items.map((item) => ({
        itemName: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: roundTo2(item.quantity * item.unitPrice),
    }));
    const subtotal = roundTo2(breakdown.reduce((sum, b) => sum + b.totalPrice, 0));
    const taxPercent = input.taxPercent ?? 0;
    const taxAmount = roundTo2((subtotal * taxPercent) / 100);
    const serviceCharge = roundTo2(input.serviceCharge ?? 0);
    const extraChargesTotal = roundTo2((input.extraCharges ?? []).reduce((s, e) => s + e.amount, 0));
    const totalAmount = roundTo2(subtotal + taxAmount + serviceCharge + extraChargesTotal);
    const perHeadRate = input.headCount && input.headCount > 0 ? roundTo2(totalAmount / input.headCount) : undefined;
    return { subtotal, taxAmount, serviceCharge, extraChargesTotal, totalAmount, perHeadRate, breakdown };
}
function roundTo2(n) {
    return Math.round(n * 100) / 100;
}
