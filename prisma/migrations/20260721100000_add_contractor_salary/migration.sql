-- Per-order contractor labour cost and settlement tracking.
ALTER TABLE "Contractor" ADD COLUMN "agreedAmount" DECIMAL(12,2) NOT NULL DEFAULT 0;
ALTER TABLE "Contractor" ADD COLUMN "amountPaid" DECIMAL(12,2) NOT NULL DEFAULT 0;
ALTER TABLE "Contractor" ADD COLUMN "paymentStatus" "SalaryStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "Contractor" ADD COLUMN "paidAt" TIMESTAMP(3);
ALTER TABLE "Contractor" ADD COLUMN "paymentNotes" TEXT;
