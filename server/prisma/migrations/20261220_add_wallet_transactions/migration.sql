-- AlterTable
ALTER TABLE "swiftship"."User" ADD COLUMN     "walletBalance" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "swiftship"."WalletTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "shipmentId" TEXT,
    "type" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "balanceAfter" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SUCCESS',
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WalletTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WalletTransaction_userId_idx" ON "swiftship"."WalletTransaction"("userId");

-- CreateIndex
CREATE INDEX "WalletTransaction_shipmentId_idx" ON "swiftship"."WalletTransaction"("shipmentId");

-- CreateIndex
CREATE INDEX "WalletTransaction_createdAt_idx" ON "swiftship"."WalletTransaction"("createdAt");

-- AddForeignKey
ALTER TABLE "swiftship"."WalletTransaction" ADD CONSTRAINT "WalletTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "swiftship"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "swiftship"."WalletTransaction" ADD CONSTRAINT "WalletTransaction_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "swiftship"."Shipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
