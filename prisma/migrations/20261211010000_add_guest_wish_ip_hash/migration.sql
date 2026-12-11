-- AlterTable
ALTER TABLE "GiftWish" ADD COLUMN "ipHash" TEXT;

-- CreateIndex
CREATE INDEX "GiftWish_guestbookId_roundNumber_ipHash_idx" ON "GiftWish"("guestbookId", "roundNumber", "ipHash");
