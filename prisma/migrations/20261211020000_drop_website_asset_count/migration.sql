-- The photo limit is enforced by counting GiftAsset rows inside a
-- serializable transaction; this counter was never kept up to date.
ALTER TABLE "GiftWebsite" DROP COLUMN "assetCount";
