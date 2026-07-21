import app from './app';
import { startSalaryAccrualJob } from './jobs/salaryAccrual.job';
// REDESIGN(Step 8): reminder jobs disabled until repointed at OrderSession; re-enable after notifications rework.
// import { startPaymentReminderJob } from './jobs/paymentReminder.job';
// import { startDeliveryReminderJob } from './jobs/deliveryReminder.job';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CaterPOS API running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);

  if (process.env.NODE_ENV !== 'test') {
    // Payroll accrual has no session-schema dependency, so it runs today.
    startSalaryAccrualJob();
    // REDESIGN(Step 8): re-enable once reminder jobs are repointed at OrderSession.
    // startPaymentReminderJob();
    // startDeliveryReminderJob();
  }
});
