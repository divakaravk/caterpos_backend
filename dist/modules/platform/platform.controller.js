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
exports.getAllCompanies = getAllCompanies;
exports.getPlatformStats = getPlatformStats;
exports.changePlan = changePlan;
const PlatformService = __importStar(require("./platform.service"));
const enums_1 = require("../../generated/prisma/enums");
async function getAllCompanies(_req, res, next) {
    try {
        const companies = await PlatformService.getAllCompaniesWithStats();
        res.json(companies);
    }
    catch (err) {
        next(err);
    }
}
async function getPlatformStats(_req, res, next) {
    try {
        const stats = await PlatformService.getPlatformStats();
        res.json(stats);
    }
    catch (err) {
        next(err);
    }
}
async function changePlan(req, res, next) {
    try {
        const { plan } = req.body;
        if (!Object.values(enums_1.PlanType).includes(plan)) {
            res.status(400).json({ error: `Invalid plan. Must be one of: ${Object.values(enums_1.PlanType).join(', ')}` });
            return;
        }
        const company = await PlatformService.changePlan(req.params['id'], plan);
        res.json(company);
    }
    catch (err) {
        next(err);
    }
}
