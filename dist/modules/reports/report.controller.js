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
exports.getDashboard = getDashboard;
exports.getSalesReport = getSalesReport;
exports.getCategoryReport = getCategoryReport;
exports.getDeliveryReport = getDeliveryReport;
exports.getOverallReport = getOverallReport;
const ReportService = __importStar(require("./report.service"));
async function getDashboard(req, res, next) {
    try {
        const summary = await ReportService.getDashboardSummary(req.user.companyId);
        res.json(summary);
    }
    catch (err) {
        next(err);
    }
}
async function getSalesReport(req, res, next) {
    try {
        // Mobile sends `from`/`to`; accept `dateFrom`/`dateTo` too for compatibility.
        const dateFrom = (req.query['from'] ?? req.query['dateFrom']);
        const dateTo = (req.query['to'] ?? req.query['dateTo']);
        if (!dateFrom || !dateTo) {
            res.status(400).json({ error: 'from and to dates are required' });
            return;
        }
        const report = await ReportService.getSalesReport(req.user.companyId, dateFrom, dateTo);
        res.json(report);
    }
    catch (err) {
        next(err);
    }
}
async function getCategoryReport(req, res, next) {
    try {
        // Mobile sends `from`/`to`; accept `dateFrom`/`dateTo` too for compatibility.
        const dateFrom = (req.query['from'] ?? req.query['dateFrom']);
        const dateTo = (req.query['to'] ?? req.query['dateTo']);
        if (!dateFrom || !dateTo) {
            res.status(400).json({ error: 'from and to dates are required' });
            return;
        }
        const report = await ReportService.getCategoryReport(req.user.companyId, dateFrom, dateTo);
        res.json(report);
    }
    catch (err) {
        next(err);
    }
}
async function getDeliveryReport(req, res, next) {
    try {
        // Mobile sends `from`/`to`; accept `dateFrom`/`dateTo` too for compatibility.
        const dateFrom = (req.query['from'] ?? req.query['dateFrom']);
        const dateTo = (req.query['to'] ?? req.query['dateTo']);
        if (!dateFrom || !dateTo) {
            res.status(400).json({ error: 'from and to dates are required' });
            return;
        }
        const report = await ReportService.getDeliveryReport(req.user.companyId, dateFrom, dateTo);
        res.json(report);
    }
    catch (err) {
        next(err);
    }
}
async function getOverallReport(req, res, next) {
    try {
        const dateFrom = (req.query['from'] ?? req.query['dateFrom']);
        const dateTo = (req.query['to'] ?? req.query['dateTo']);
        // Both optional — omit for all-time; if one is sent, both are required.
        if ((dateFrom && !dateTo) || (!dateFrom && dateTo)) {
            res.status(400).json({ error: 'Provide both from and to dates, or neither' });
            return;
        }
        const report = await ReportService.getOverallReport(req.user.companyId, dateFrom, dateTo);
        res.json(report);
    }
    catch (err) {
        next(err);
    }
}
