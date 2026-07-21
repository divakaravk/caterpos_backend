-- Head contractor type on order assignment
ALTER TABLE "Contractor" ADD COLUMN "contractorTypeId" TEXT;

CREATE INDEX "Contractor_contractorTypeId_idx" ON "Contractor"("contractorTypeId");

ALTER TABLE "Contractor" ADD CONSTRAINT "Contractor_contractorTypeId_fkey" FOREIGN KEY ("contractorTypeId") REFERENCES "ContractorType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
