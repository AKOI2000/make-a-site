-- New guestbooks accept wishes by default.
ALTER TABLE "GiftGuestbook" ALTER COLUMN "status" SET DEFAULT 'OPEN';

-- Until now the CLOSED status was never enforced, so every existing
-- guestbook was effectively open. Keep it that way now that it is enforced.
UPDATE "GiftGuestbook" SET "status" = 'OPEN' WHERE "status" = 'CLOSED';
