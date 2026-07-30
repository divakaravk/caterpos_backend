"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateReceiptPdf = generateReceiptPdf;
const pdfkit_1 = __importDefault(require("pdfkit"));
const dateHelpers_1 = require("./dateHelpers");
function generateReceiptPdf(data) {
    return new Promise((resolve, reject) => {
        const doc = new pdfkit_1.default({ margin: 40, size: 'A4' });
        const chunks = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
        // Header
        doc.fontSize(20).font('Helvetica-Bold').text('CaterPOS', { align: 'center' });
        doc.fontSize(10).font('Helvetica').text('Catering Service Receipt', { align: 'center' });
        doc.moveDown(0.5);
        // Order info
        doc.fontSize(12).font('Helvetica-Bold').text(`Order: ${data.orderNumber}`, { continued: true });
        doc.font('Helvetica').text(`   Date: ${(0, dateHelpers_1.formatDateTime)(new Date())}`, { align: 'right' });
        doc.moveDown(0.3);
        doc.fontSize(10).text(`Customer: ${data.customer.name}   Phone: ${data.customer.phone}`);
        doc.text(`Event: ${data.eventType}   Event Date: ${(0, dateHelpers_1.formatDate)(data.eventDate)}`);
        if (data.headCount)
            doc.text(`Head Count: ${data.headCount}`);
        doc.moveDown(0.5);
        // Items table header
        doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.2);
        doc.font('Helvetica-Bold').fontSize(9);
        doc.text('Item', 40, doc.y, { width: 200 });
        doc.text('Qty', 240, doc.y - doc.currentLineHeight(), { width: 60, align: 'right' });
        doc.text('Unit Price', 300, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });
        doc.text('Total', 400, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });
        doc.moveDown(0.2);
        doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.2);
        // Items
        doc.font('Helvetica').fontSize(9);
        data.items.forEach((item) => {
            const y = doc.y;
            doc.text(item.name, 40, y, { width: 200 });
            doc.text(item.quantity.toFixed(2), 240, y, { width: 60, align: 'right' });
            doc.text(`₹${item.unitPrice.toFixed(2)}`, 300, y, { width: 100, align: 'right' });
            doc.text(`₹${item.totalPrice.toFixed(2)}`, 400, y, { width: 100, align: 'right' });
            doc.moveDown(0.3);
        });
        doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.3);
        // Totals
        const printTotal = (label, value) => {
            doc.font('Helvetica').text(label, 300, doc.y, { width: 170, align: 'right' });
            doc.text(`₹${value.toFixed(2)}`, 470, doc.y - doc.currentLineHeight(), { width: 80, align: 'right' });
            doc.moveDown(0.3);
        };
        printTotal('Subtotal', data.subtotal);
        if (data.taxPercent > 0)
            printTotal(`Tax (${data.taxPercent}%)`, data.taxAmount);
        if (data.serviceCharge > 0)
            printTotal('Service Charge', data.serviceCharge);
        doc.font('Helvetica-Bold');
        printTotal('Total Amount', data.totalAmount);
        doc.font('Helvetica');
        printTotal('Advance Paid', data.advancePaid);
        doc.font('Helvetica-Bold').fontSize(10);
        printTotal('Balance Due', data.balanceDue);
        doc.moveDown(0.5);
        // Payment history
        if (data.payments.length > 0) {
            doc.font('Helvetica-Bold').fontSize(10).text('Payment History:');
            doc.font('Helvetica').fontSize(9);
            data.payments.forEach((p) => {
                doc.text(`• ₹${p.amount.toFixed(2)} via ${p.method} on ${(0, dateHelpers_1.formatDate)(p.paidAt)}`);
            });
        }
        doc.moveDown(1);
        doc.fontSize(8).fillColor('gray').text('Thank you for choosing CaterPOS. This is a computer-generated receipt.', { align: 'center' });
        doc.end();
    });
}
