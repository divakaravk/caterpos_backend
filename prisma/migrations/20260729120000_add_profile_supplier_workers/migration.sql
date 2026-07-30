-- Directory contractors/suppliers can store a main contact plus sub-workers,
-- matching the order contractor crew pattern.

CREATE TABLE "ContractorProfileWorker" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractorProfileWorker_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SupplierWorker" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplierWorker_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContractorProfileWorker_companyId_idx" ON "ContractorProfileWorker"("companyId");
CREATE INDEX "ContractorProfileWorker_profileId_idx" ON "ContractorProfileWorker"("profileId");
CREATE INDEX "SupplierWorker_companyId_idx" ON "SupplierWorker"("companyId");
CREATE INDEX "SupplierWorker_supplierId_idx" ON "SupplierWorker"("supplierId");

ALTER TABLE "ContractorProfileWorker" ADD CONSTRAINT "ContractorProfileWorker_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ContractorProfileWorker" ADD CONSTRAINT "ContractorProfileWorker_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "ContractorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SupplierWorker" ADD CONSTRAINT "SupplierWorker_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SupplierWorker" ADD CONSTRAINT "SupplierWorker_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE CASCADE ON UPDATE CASCADE;
