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
exports.getBoard = getBoard;
exports.getSession = getSession;
exports.updateStatus = updateStatus;
exports.assignStaff = assignStaff;
exports.updateSession = updateSession;
const SessionService = __importStar(require("./session.service"));
async function getBoard(req, res, next) {
    try {
        // Delivery staff only see their own assigned sessions.
        const staffId = req.user.role === 'DELIVERY_STAFF' ? req.user.staffId : undefined;
        const board = await SessionService.getBoard(req.user.companyId, req.query['date'], staffId);
        res.json(board);
    }
    catch (err) {
        next(err);
    }
}
async function getSession(req, res, next) {
    try {
        const session = await SessionService.getById(req.params['id'], req.user.companyId);
        res.json(session);
    }
    catch (err) {
        next(err);
    }
}
async function updateStatus(req, res, next) {
    try {
        const session = await SessionService.updateStatus(req.params['id'], req.user.companyId, req.body.status);
        res.json(session);
    }
    catch (err) {
        next(err);
    }
}
async function assignStaff(req, res, next) {
    try {
        const session = await SessionService.assignStaff(req.params['id'], req.user.companyId, req.body.assignedStaffId);
        res.json(session);
    }
    catch (err) {
        next(err);
    }
}
async function updateSession(req, res, next) {
    try {
        const session = await SessionService.updateSession(req.params['id'], req.user.companyId, req.body);
        res.json(session);
    }
    catch (err) {
        next(err);
    }
}
