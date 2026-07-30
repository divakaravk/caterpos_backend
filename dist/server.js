"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const salaryAccrual_job_1 = require("./jobs/salaryAccrual.job");
// REDESIGN(Step 8): reminder jobs disabled until repointed at OrderSession; re-enable after notifications rework.
// import { startPaymentReminderJob } from './jobs/paymentReminder.job';
// import { startDeliveryReminderJob } from './jobs/deliveryReminder.job';
const PORT = process.env.PORT || 5000;
app_1.default.listen(PORT, () => {
    console.log(`CaterPOS API running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
    if (process.env.NODE_ENV !== 'test') {
        // Payroll accrual has no session-schema dependency, so it runs today.
        (0, salaryAccrual_job_1.startSalaryAccrualJob)();
        // REDESIGN(Step 8): re-enable once reminder jobs are repointed at OrderSession.
        // startPaymentReminderJob();
        // startDeliveryReminderJob();
    }
});
