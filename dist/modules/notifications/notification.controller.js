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
exports.getLogs = getLogs;
exports.sendManual = sendManual;
const NotificationService = __importStar(require("./notification.service"));
async function getLogs(req, res, next) {
    try {
        const orderId = req.query['orderId'];
        const page = req.query['page'] ? parseInt(req.query['page']) : 1;
        const limit = req.query['limit'] ? parseInt(req.query['limit']) : 20;
        const result = await NotificationService.getNotificationLogs(req.user.companyId, orderId, page, limit);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function sendManual(req, res, next) {
    try {
        const { orderId, type, templateKey, vars, fcmToken, phone } = req.body;
        await NotificationService.sendNotification({ companyId: req.user.companyId, orderId, type, templateKey, vars, fcmToken, phone });
        res.json({ message: 'Notification sent' });
    }
    catch (err) {
        next(err);
    }
}
