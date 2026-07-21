-- Per sub-worker salary under a head contractor; head total is the sum.
ALTER TABLE "ContractorWorker" ADD COLUMN "agreedAmount" DECIMAL(12, 2) NOT NULL DEFAULT 0;

ALTER TABLE "ContractorWorker" DROP CONSTRAINT IF EXISTS "ContractorWorker_contractorTypeId_fkey";
DROP INDEX IF EXISTS "ContractorWorker_contractorTypeId_idx";
ALTER TABLE "ContractorWorker" DROP COLUMN IF EXISTS "contractorTypeId";
ALTER TABLE "ContractorWorker" DROP COLUMN IF EXISTS "role";
