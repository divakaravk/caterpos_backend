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
exports.getContractor = getContractor;
exports.upsertContractor = upsertContractor;
exports.updateContractorSalary = updateContractorSalary;
exports.payContractor = payContractor;
exports.deleteContractor = deleteContractor;
const ContractorService = __importStar(require("./contractor.service"));
async function getContractor(req, res, next) {
    try {
        const contractor = await ContractorService.getForOrder(req.params['orderId'], req.user.companyId);
        res.json(contractor);
    }
    catch (err) {
        next(err);
    }
}
async function upsertContractor(req, res, next) {
    try {
        const contractor = await ContractorService.upsertForOrder(req.params['orderId'], req.user.companyId, req.body);
        res.json(contractor);
    }
    catch (err) {
        next(err);
    }
}
async function updateContractorSalary(req, res, next) {
    try {
        const contractor = await ContractorService.updateSalaryForOrder(req.params['orderId'], req.user.companyId, req.body);
        res.json(contractor);
    }
    catch (err) {
        next(err);
    }
}
async function payContractor(req, res, next) {
    try {
        const contractor = await ContractorService.payContractorForOrder(req.params['orderId'], req.user.companyId, req.body);
        res.json(contractor);
    }
    catch (err) {
        next(err);
    }
}
async function deleteContractor(req, res, next) {
    try {
        const result = await ContractorService.deleteForOrder(req.params['orderId'], req.user.companyId);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
