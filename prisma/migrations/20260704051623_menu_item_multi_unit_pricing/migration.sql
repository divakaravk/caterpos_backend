/*
  Warnings:

  - You are about to drop the column `basePrice` on the `MenuItem` table. All the data in the column will be lost.
  - You are about to drop the column `unitType` on the `MenuItem` table. All the data in the column will be lost.
  - Added the required column `unitType` to the `SessionItem` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "MenuItem" DROP COLUMN "basePrice",
DROP COLUMN "unitType";

-- AlterTable
ALTER TABLE "SessionItem" ADD COLUMN     "unitType" "UnitType" NOT NULL;

-- CreateTable
CREATE TABLE "MenuItemUnit" (
    "id" TEXT NOT NULL,
    "menuItemId" TEXT NOT NULL,
    "unitType" "UnitType" NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MenuItemUnit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MenuItemUnit_menuItemId_idx" ON "MenuItemUnit"("menuItemId");

-- CreateIndex
CREATE UNIQUE INDEX "MenuItemUnit_menuItemId_unitType_key" ON "MenuItemUnit"("menuItemId", "unitType");

-- AddForeignKey
ALTER TABLE "MenuItemUnit" ADD CONSTRAINT "MenuItemUnit_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
