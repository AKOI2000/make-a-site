-- Restore the unused assetCount column: previously deployed code still
-- selects it, so dropping it before redeploying broke website updates and
-- deletes. Drop it again in a later migration after deployment.
ALTER TABLE "GiftWebsite" ADD COLUMN IF NOT EXISTS "assetCount" INTEGER NOT NULL DEFAULT 0;
