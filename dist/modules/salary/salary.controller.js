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
exports.listForStaff = listForStaff;
exports.listRevisions = listRevisions;
exports.listForMonth = listForMonth;
exports.update = update;
exports.pay = pay;
exports.run = run;
const SalaryService = __importStar(require("./salary.service"));
async function listForStaff(req, res, next) {
    try {
        const rows = await SalaryService.listSalaryForStaff(req.user.companyId, req.params['staffId']);
        res.json(rows);
    }
    catch (err) {
        next(err);
    }
}
async function listRevisions(req, res, next) {
    try {
        const rows = await SalaryService.listSalaryRevisions(req.user.companyId, req.params['staffId']);
        res.json(rows);
    }
    catch (err) {
        next(err);
    }
}
async function listForMonth(req, res, next) {
    try {
        const now = new Date();
        const year = Number(req.query['year']) || now.getFullYear();
        const month = Number(req.query['month']) || now.getMonth() + 1;
        const rows = await SalaryService.listSalaryForMonth(req.user.companyId, year, month);
        res.json(rows);
    }
    catch (err) {
        next(err);
    }
}
async function update(req, res, next) {
    try {
        const row = await SalaryService.updateSalary(req.user.companyId, req.params['id'], req.body);
        res.json(row);
    }
    catch (err) {
        next(err);
    }
}
async function pay(req, res, next) {
    try {
        const row = await SalaryService.paySalary(req.user.companyId, req.params['id'], req.body);
        res.locals['message'] = 'Salary marked paid';
        res.json(row);
    }
    catch (err) {
        next(err);
    }
}
/**
 * Manually trigger the monthly accrual for the current month (or a given
 * year/month). Useful for the very first month, or to backfill after adding a
 * staff member. Idempotent — safe to hit repeatedly.
 */
async function run(req, res, next) {
    try {
        const now = new Date();
        const year = Number(req.body?.year) || now.getFullYear();
        const month = Number(req.body?.month) || now.getMonth() + 1;
        const created = await SalaryService.accrueMonthlySalaries(year, month);
        res.locals['message'] = `Accrued ${created} salary record(s) for ${month}/${year}`;
        res.json({ year, month, created });
    }
    catch (err) {
        next(err);
    }
}
