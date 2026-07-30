"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaymentsByOrder = getPaymentsByOrder;
exports.recordPayment = recordPayment;
exports.verifyPayment = verifyPayment;
exports.getPendingPayments = getPendingPayments;
exports.getPaymentReport = getPaymentReport;
const PaymentService = __importStar(require("./payment.service"));
async function getPaymentsByOrder(req, res, next) {
    try {
        const result = await PaymentService.getPaymentsByOrder(req.user.companyId, req.params['orderId']);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function recordPayment(req, res, next) {
    try {
        const payment = await PaymentService.recordPayment(req.user.companyId, req.body);
        res.status(201).json(payment);
    }
    catch (err) {
        next(err);
    }
}
async function verifyPayment(req, res, next) {
    try {
        const payment = await PaymentService.verifyPayment(req.user.companyId, req.params['id'], req.user.staffId);
        res.json(payment);
    }
    catch (err) {
        next(err);
    }
}
async function getPendingPayments(req, res, next) {
    try {
        const orders = await PaymentService.getPendingPayments(req.user.companyId);
        res.json(orders);
    }
    catch (err) {
        next(err);
    }
}
async function getPaymentReport(req, res, next) {
    try {
        const dateFrom = req.query['dateFrom'];
        const dateTo = req.query['dateTo'];
        if (!dateFrom || !dateTo) {
            res.status(400).json({ error: 'dateFrom and dateTo are required' });
            return;
        }
        const report = await PaymentService.getPaymentReport(req.user.companyId, dateFrom, dateTo);
        res.json(report);
    }
    catch (err) {
        next(err);
    }
}
