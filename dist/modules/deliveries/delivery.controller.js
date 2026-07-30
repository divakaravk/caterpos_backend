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
exports.listDeliveries = listDeliveries;
exports.createDelivery = createDelivery;
exports.getDelivery = getDelivery;
exports.updateDelivery = updateDelivery;
exports.updateStatus = updateStatus;
exports.assignStaff = assignStaff;
exports.getTodayDeliveries = getTodayDeliveries;
const DeliveryService = __importStar(require("./delivery.service"));
async function listDeliveries(req, res, next) {
    try {
        const staffId = req.user.role === 'DELIVERY_STAFF'
            ? req.user.staffId
            : req.query['staffId'];
        const result = await DeliveryService.listDeliveries(req.user.companyId, {
            date: req.query['date'],
            slot: req.query['slot'],
            status: req.query['status'],
            staffId,
            page: req.query['page'] ? parseInt(req.query['page']) : 1,
            limit: req.query['limit'] ? parseInt(req.query['limit']) : 20,
        });
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function createDelivery(req, res, next) {
    try {
        const delivery = await DeliveryService.createDelivery(req.body, req.user.companyId);
        res.status(201).json(delivery);
    }
    catch (err) {
        next(err);
    }
}
async function getDelivery(req, res, next) {
    try {
        const delivery = await DeliveryService.getDeliveryById(req.params['id'], req.user.companyId);
        res.json(delivery);
    }
    catch (err) {
        next(err);
    }
}
async function updateDelivery(req, res, next) {
    try {
        const delivery = await DeliveryService.updateDelivery(req.params['id'], req.user.companyId, req.body);
        res.json(delivery);
    }
    catch (err) {
        next(err);
    }
}
async function updateStatus(req, res, next) {
    try {
        const delivery = await DeliveryService.updateDeliveryStatus(req.params['id'], req.user.companyId, req.body.status);
        res.json(delivery);
    }
    catch (err) {
        next(err);
    }
}
async function assignStaff(req, res, next) {
    try {
        const delivery = await DeliveryService.assignStaff(req.params['id'], req.user.companyId, req.body.assignedStaffId);
        res.json(delivery);
    }
    catch (err) {
        next(err);
    }
}
async function getTodayDeliveries(req, res, next) {
    try {
        const deliveries = await DeliveryService.getTodayDeliveries(req.user.companyId);
        res.json(deliveries);
    }
    catch (err) {
        next(err);
    }
}
