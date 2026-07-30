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
exports.listOrders = listOrders;
exports.createOrder = createOrder;
exports.getOrder = getOrder;
exports.reviseOrder = reviseOrder;
exports.updateStatus = updateStatus;
exports.confirmOrder = confirmOrder;
exports.cancelOrder = cancelOrder;
exports.completeOrder = completeOrder;
const OrderService = __importStar(require("./order.service"));
async function listOrders(req, res, next) {
    try {
        const result = await OrderService.listOrders(req.user.companyId, {
            status: req.query['status'],
            customerId: req.query['customerId'],
            dateFrom: req.query['dateFrom'],
            dateTo: req.query['dateTo'],
            page: req.query['page'] ? parseInt(req.query['page']) : 1,
            limit: req.query['limit'] ? parseInt(req.query['limit']) : 20,
        });
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function createOrder(req, res, next) {
    try {
        const order = await OrderService.createOrder(req.user.companyId, req.body, req.user.staffId);
        res.status(201).json(order);
    }
    catch (err) {
        next(err);
    }
}
async function getOrder(req, res, next) {
    try {
        const order = await OrderService.getOrderById(req.user.companyId, req.params['id']);
        res.json(order);
    }
    catch (err) {
        next(err);
    }
}
async function reviseOrder(req, res, next) {
    try {
        const order = await OrderService.reviseOrder(req.user.companyId, req.params['id'], req.body);
        res.json(order);
    }
    catch (err) {
        next(err);
    }
}
async function updateStatus(req, res, next) {
    try {
        const order = await OrderService.updateOrderStatus(req.user.companyId, req.params['id'], req.body.status);
        res.json(order);
    }
    catch (err) {
        next(err);
    }
}
async function confirmOrder(req, res, next) {
    try {
        const order = await OrderService.updateOrderStatus(req.user.companyId, req.params['id'], 'CONFIRMED');
        res.json(order);
    }
    catch (err) {
        next(err);
    }
}
async function cancelOrder(req, res, next) {
    try {
        const order = await OrderService.updateOrderStatus(req.user.companyId, req.params['id'], 'CANCELLED');
        res.json(order);
    }
    catch (err) {
        next(err);
    }
}
async function completeOrder(req, res, next) {
    try {
        const order = await OrderService.completeOrder(req.user.companyId, req.params['id']);
        res.json(order);
    }
    catch (err) {
        next(err);
    }
}
