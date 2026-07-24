/*
  Warnings:

  - A unique constraint covering the columns `[phone]` on the table `Client` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Client_phone_key" ON "Client"("phone");

-- AddForeignKey
ALTER TABLE "PackageUpgradeRequest" ADD CONSTRAINT "PackageUpgradeRequest_currentPackageId_fkey" FOREIGN KEY ("currentPackageId") REFERENCES "Package"("id") ON DELETE SET NULL ON UPDATE CASCADE;
