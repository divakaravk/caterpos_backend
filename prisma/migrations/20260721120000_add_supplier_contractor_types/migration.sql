-- Supplier & contractor type lookups + master directories

CREATE TABLE "SupplierType" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupplierType_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "supplierTypeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ContractorType" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContractorType_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ContractorProfile" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "contractorTypeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "altPhone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ContractorProfile_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Contractor" ADD COLUMN "profileId" TEXT;
ALTER TABLE "ContractorWorker" ADD COLUMN "contractorTypeId" TEXT;
ALTER TABLE "GroceryBill" ADD COLUMN "supplierId" TEXT;

CREATE INDEX "SupplierType_companyId_idx" ON "SupplierType"("companyId");
CREATE INDEX "Supplier_companyId_idx" ON "Supplier"("companyId");
CREATE INDEX "Supplier_supplierTypeId_idx" ON "Supplier"("supplierTypeId");
CREATE INDEX "ContractorType_companyId_idx" ON "ContractorType"("companyId");
CREATE INDEX "ContractorProfile_companyId_idx" ON "ContractorProfile"("companyId");
CREATE INDEX "ContractorProfile_contractorTypeId_idx" ON "ContractorProfile"("contractorTypeId");
CREATE INDEX "ContractorWorker_contractorTypeId_idx" ON "ContractorWorker"("contractorTypeId");

ALTER TABLE "SupplierType" ADD CONSTRAINT "SupplierType_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Supplier" ADD CONSTRAINT "Supplier_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Supplier" ADD CONSTRAINT "Supplier_supplierTypeId_fkey" FOREIGN KEY ("supplierTypeId") REFERENCES "SupplierType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ContractorType" ADD CONSTRAINT "ContractorType_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ContractorProfile" ADD CONSTRAINT "ContractorProfile_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ContractorProfile" ADD CONSTRAINT "ContractorProfile_contractorTypeId_fkey" FOREIGN KEY ("contractorTypeId") REFERENCES "ContractorType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Contractor" ADD CONSTRAINT "Contractor_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "ContractorProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ContractorWorker" ADD CONSTRAINT "ContractorWorker_contractorTypeId_fkey" FOREIGN KEY ("contractorTypeId") REFERENCES "ContractorType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GroceryBill" ADD CONSTRAINT "GroceryBill_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE SET NULL ON UPDATE CASCADE;
