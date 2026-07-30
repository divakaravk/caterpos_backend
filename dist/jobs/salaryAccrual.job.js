"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startSalaryAccrualJob = startSalaryAccrualJob;
const node_cron_1 = __importDefault(require("node-cron"));
const salary_service_1 = require("../modules/salary/salary.service");
/**
 * Monthly payroll accrual. At 00:05 IST on the 1st of every month, snapshot each
 * active PERMANENT staff member's current monthlySalary into a SalaryRecord for
 * the month that just started. Idempotent (unique per staff/year/month), so a
 * restart, redeploy, or manual re-run never double-charges.
 *
 * Unlike the delivery/payment reminder jobs, this does not depend on the
 * pre-session schema, so it is safe to run today.
 */
function startSalaryAccrualJob() {
    node_cron_1.default.schedule('5 0 1 * *', async () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1; // 1–12
        try {
            const created = await (0, salary_service_1.accrueMonthlySalaries)(year, month);
            console.log(`[Job] Salary accrual for ${month}/${year}: ${created} record(s) created`);
        }
        catch (err) {
            console.error('[Job] Salary accrual failed:', err);
        }
    }, { timezone: 'Asia/Kolkata' });
    console.log('[Job] Salary accrual job scheduled (1st of month, 00:05 IST)');
}
