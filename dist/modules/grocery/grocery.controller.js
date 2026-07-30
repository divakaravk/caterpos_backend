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
exports.listBills = listBills;
exports.createBill = createBill;
exports.getBill = getBill;
exports.costSummary = costSummary;
exports.deleteBill = deleteBill;
const GroceryService = __importStar(require("./grocery.service"));
async function listBills(req, res, next) {
    try {
        const bills = await GroceryService.listForOrder(req.params['orderId'], req.user.companyId);
        res.json(bills);
    }
    catch (err) {
        next(err);
    }
}
async function createBill(req, res, next) {
    try {
        const bill = await GroceryService.createForOrder(req.params['orderId'], req.user.companyId, req.body);
        res.status(201).json(bill);
    }
    catch (err) {
        next(err);
    }
}
async function getBill(req, res, next) {
    try {
        const bill = await GroceryService.getBill(req.params['orderId'], req.user.companyId, req.params['billId']);
        res.json(bill);
    }
    catch (err) {
        next(err);
    }
}
async function costSummary(req, res, next) {
    try {
        const summary = await GroceryService.costSummaryForOrder(req.params['orderId'], req.user.companyId);
        res.json(summary);
    }
    catch (err) {
        next(err);
    }
}
async function deleteBill(req, res, next) {
    try {
        const result = await GroceryService.deleteBill(req.params['orderId'], req.user.companyId, req.params['billId']);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
