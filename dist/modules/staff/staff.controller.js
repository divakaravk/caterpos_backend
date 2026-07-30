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
exports.listStaff = listStaff;
exports.createStaff = createStaff;
exports.updateStaff = updateStaff;
exports.setActive = setActive;
exports.resetDevice = resetDevice;
const StaffService = __importStar(require("./staff.service"));
async function listStaff(req, res, next) {
    try {
        const staff = await StaffService.listStaff(req.user.companyId);
        res.json(staff);
    }
    catch (err) {
        next(err);
    }
}
async function createStaff(req, res, next) {
    try {
        const staff = await StaffService.createStaff(req.user.companyId, req.body, req.user.staffId);
        res.status(201).json(staff);
    }
    catch (err) {
        next(err);
    }
}
async function updateStaff(req, res, next) {
    try {
        const staff = await StaffService.updateStaff(req.user.companyId, req.params['id'], req.body, req.user.staffId);
        res.json(staff);
    }
    catch (err) {
        next(err);
    }
}
async function setActive(req, res, next) {
    try {
        const staff = await StaffService.setStaffActive(req.user.companyId, req.params['id'], req.body.isActive);
        res.json(staff);
    }
    catch (err) {
        next(err);
    }
}
async function resetDevice(req, res, next) {
    try {
        const staff = await StaffService.resetStaffDevice(req.user.companyId, req.params['id']);
        res.locals['message'] = 'Device reset. The user can now log in on a new device.';
        res.json(staff);
    }
    catch (err) {
        next(err);
    }
}
