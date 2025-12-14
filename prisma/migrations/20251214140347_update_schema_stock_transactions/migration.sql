/*
  Warnings:

  - You are about to drop the column `barcode` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `batchNumber` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `expiryDate` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `supplierId` on the `Product` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Product" DROP CONSTRAINT "Product_supplierId_fkey";

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "barcode",
DROP COLUMN "batchNumber",
DROP COLUMN "expiryDate",
DROP COLUMN "price",
DROP COLUMN "quantity",
DROP COLUMN "supplierId",
ADD COLUMN     "description" TEXT;

-- AlterTable
ALTER TABLE "StockTransaction" ADD COLUMN     "batchNumber" TEXT,
ADD COLUMN     "condition" TEXT,
ADD COLUMN     "expiryDate" TIMESTAMP(3),
ADD COLUMN     "invoiceId" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "purchaserId" TEXT,
ADD COLUMN     "reason" TEXT,
ADD COLUMN     "totalCost" DECIMAL(65,30),
ADD COLUMN     "totalValue" DECIMAL(65,30),
ADD COLUMN     "unitCost" DECIMAL(65,30),
ADD COLUMN     "unitPrice" DECIMAL(65,30);

-- CreateTable
CREATE TABLE "Purchaser" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "department" TEXT,

    CONSTRAINT "Purchaser_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "StockTransaction" ADD CONSTRAINT "StockTransaction_purchaserId_fkey" FOREIGN KEY ("purchaserId") REFERENCES "Purchaser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
