import { createHmac, randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import { prisma } from "@/lib/prisma";
import { revalidatePublicWebsite } from "@/lib/revalidate";
import { deleteObjectQuietly, putWebpImage } from "@/lib/storage";
import {
  UploadError,
  convertUploadToWebp,
  getImageFileError,
  isRequestTooLarge,
} from "@/lib/uploads";

export const runtime = "nodejs";

const MAX_WISHES = 20;
const MAX_NAME_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 2000;
const VISITOR_COOKIE = "gift_guest_visitor";
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const GUESTBOOK_CLOSED_MESSAGE =
  "This guestbook is not accepting wishes right now.";

// Guests at the same party often share one network, so this is generous.
const MAX_WISHES_PER_IP_PER_ROUND = 5;

function errorResponse(message, status) {
  return Response.json({ message }, { status });
}

function getClientIp(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    null
  );
}

// Store a keyed hash rather than the raw IP address.
function hashIp(ip) {
  if (!ip) return null;

  return createHmac("sha256", process.env.AUTH_SECRET || "guestbook-ip")
    .update(ip)
    .digest("hex");
}

// Uses the Cloudflare rate-limit binding. If it is unavailable (for
// example in local development), fail open: the per-round cap and the
// database constraints still apply.
async function isRateLimited(ip) {
  if (!ip) return false;

  try {
    const { env } = await getCloudflareContext({ async: true });

    if (!env?.GUESTBOOK_RATE_LIMITER) return false;

    const { success } = await env.GUESTBOOK_RATE_LIMITER.limit({
      key: `guestbook:${ip}`,
    });

    return !success;
  } catch (error) {
    console.error("Guestbook rate limit check failed:", {
      message: error.message,
    });

    return false;
  }
}

function isValidVisitorId(value) {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

function getVisitorCookieHeader(visitorId) {
  const secure =
    process.env.NODE_ENV === "production" ? "; Secure" : "";

  return (
    `${VISITOR_COOKIE}=${visitorId}; Path=/; HttpOnly; SameSite=Lax; ` +
    `Max-Age=${VISITOR_COOKIE_MAX_AGE}${secure}`
  );
}

function isUniqueConstraintError(error) {
  return (
    error?.code === "P2002" ||
    (error?.code === "P2010" &&
      String(error?.meta?.code) === "23505") ||
    String(error?.message || "").includes("23505")
  );
}

function deleteGuestPhoto(storageKey) {
  return deleteObjectQuietly(storageKey, "Guest photo cleanup");
}

export async function POST(request, { params }) {
  let storageKey = null;
  let wishCreated = false;

  try {
    const { slug } = await params;

    if (!slug) {
      return errorResponse("Website not found.", 404);
    }

    if (isRequestTooLarge(request)) {
      return errorResponse("The submission is too large.", 413);
    }

    const clientIp = getClientIp(request);
    const ipHash = hashIp(clientIp);

    if (await isRateLimited(clientIp)) {
      return errorResponse(
        "Too many submissions. Please wait a minute and try again.",
        429,
      );
    }

    const cookieVisitorId = request.cookies?.get(VISITOR_COOKIE)?.value;
    const hasValidVisitorCookie = isValidVisitorId(cookieVisitorId);
    const visitorId = hasValidVisitorCookie
      ? cookieVisitorId
      : randomUUID();

    const formData = await request.formData();

    const rawName = formData.get("guestName");
    const rawMessage = formData.get("message");

    if (
      typeof rawName !== "string" ||
      typeof rawMessage !== "string"
    ) {
      return errorResponse("A name and message are required.", 400);
    }

    const guestName = rawName.trim();
    const message = rawMessage.trim();

    if (!guestName) {
      return errorResponse("Please enter your name.", 400);
    }

    if (!message) {
      return errorResponse("Please enter a birthday wish.", 400);
    }

    if (
      guestName.length > MAX_NAME_LENGTH ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return errorResponse("Your name or message is too long.", 400);
    }

    const fileValue = formData.get("photo");

    if (typeof fileValue === "string" && fileValue.trim()) {
      return errorResponse("Invalid photo upload.", 400);
    }

    // Browsers may include an empty File when no photo is selected.
    const file =
      fileValue &&
      typeof fileValue !== "string" &&
      fileValue.name
        ? fileValue
        : null;

    const fileError = file ? getImageFileError(file) : null;

    if (fileError) {
      return errorResponse(fileError, 400);
    }

    // Run every cheap check before the expensive image processing, so
    // requests for missing, closed or full guestbooks cost almost nothing.
    const website = await prisma.giftWebsite.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
      },
      select: {
        id: true,
      },
    });

    if (!website) {
      return errorResponse("Website not found.", 404);
    }

    // Older websites may not have a guestbook record yet.
    const guestbook = await prisma.giftGuestbook.upsert({
      where: {
        websiteId: website.id,
      },
      create: {
        websiteId: website.id,
        status: "OPEN",
        wishCount: 0,
        roundNumber: 1,
      },
      update: {},
      select: {
        id: true,
        status: true,
        wishCount: true,
        roundNumber: true,
      },
    });

    if (guestbook.status !== "OPEN") {
      return errorResponse(GUESTBOOK_CLOSED_MESSAGE, 403);
    }

    if (guestbook.wishCount >= MAX_WISHES) {
      return errorResponse("This guestbook round is full.", 409);
    }

    // Give the visitor a clear response before attempting an upload.
    // The database constraint below remains the final safeguard.
    const existingWish = await prisma.giftWish.findFirst({
      where: {
        guestbookId: guestbook.id,
        roundNumber: guestbook.roundNumber,
        visitorId,
      },
      select: {
        id: true,
      },
    });

    if (existingWish) {
      return errorResponse(
        "You've already left a wish for this round.",
        409,
      );
    }

    // The visitor cookie is easy to clear, so also cap wishes per network.
    if (ipHash) {
      const wishesFromIp = await prisma.giftWish.count({
        where: {
          guestbookId: guestbook.id,
          roundNumber: guestbook.roundNumber,
          ipHash,
        },
      });

      if (wishesFromIp >= MAX_WISHES_PER_IP_PER_ROUND) {
        return errorResponse(
          "Too many wishes have been sent from this network for this round.",
          429,
        );
      }
    }

    let outputBuffer = null;

    if (file) {
      try {
        outputBuffer = await convertUploadToWebp(file);
      } catch (error) {
        if (error instanceof UploadError) {
          return errorResponse(error.message, error.status);
        }

        throw error;
      }
    }

    // Upload the optional photo before reserving a wish slot.
    if (outputBuffer) {
      storageKey =
        `guestbooks/${guestbook.id}/round-${guestbook.roundNumber}/${randomUUID()}.webp`;

      await putWebpImage(storageKey, outputBuffer);
    }

    const wishId = randomUUID();

    // Reserve a slot and create the wish in one atomic SQL statement.
    // The database unique constraint prevents duplicate wishes, even
    // when two submissions from the same visitor arrive simultaneously.
    const createdWishes = await prisma.$queryRaw`
      WITH reserved AS (
        UPDATE "GiftGuestbook" AS gb
        SET
          "wishCount" = gb."wishCount" + 1,
          "updatedAt" = CURRENT_TIMESTAMP
        FROM "GiftWebsite" AS website
        WHERE
          gb.id = ${guestbook.id}
          AND gb."websiteId" = website.id
          AND website.slug = ${slug}
          AND website.status = 'PUBLISHED'
          AND gb.status = 'OPEN'
          AND gb."roundNumber" = ${guestbook.roundNumber}
          AND gb."wishCount" < ${MAX_WISHES}
        RETURNING gb.id, gb."roundNumber"
      )
      INSERT INTO "GiftWish" (
        id,
        "guestbookId",
        "roundNumber",
        "visitorId",
        "ipHash",
        "guestName",
        message,
        "photoKey",
        "createdAt"
      )
      SELECT
        ${wishId},
        reserved.id,
        reserved."roundNumber",
        ${visitorId},
        ${ipHash},
        ${guestName},
        ${message},
        ${storageKey},
        CURRENT_TIMESTAMP
      FROM reserved
      RETURNING id, "guestName", message, "createdAt"
    `;

    if (createdWishes.length === 0) {
      await deleteGuestPhoto(storageKey);
      storageKey = null;

      const currentGuestbook =
        await prisma.giftGuestbook.findUnique({
          where: {
            id: guestbook.id,
          },
          select: {
            status: true,
            wishCount: true,
            roundNumber: true,
          },
        });

      if (currentGuestbook && currentGuestbook.status !== "OPEN") {
        return errorResponse(GUESTBOOK_CLOSED_MESSAGE, 403);
      }

      if (
        currentGuestbook &&
        currentGuestbook.wishCount >= MAX_WISHES
      ) {
        return errorResponse("This guestbook round is full.", 409);
      }

      if (
        !currentGuestbook ||
        currentGuestbook.roundNumber !== guestbook.roundNumber
      ) {
        return errorResponse(
          "The guestbook round has changed. Please refresh the page.",
          409,
        );
      }

      return errorResponse(
        "Your wish could not be submitted. Please try again.",
        409,
      );
    }

    wishCreated = true;

    // Show the new wish on the public site straight away.
    revalidatePublicWebsite(slug);

    const wish = createdWishes[0];
    const headers = new Headers();

    // Store the visitor ID in the browser after their first successful
    // submission, so later submissions use the same identifier.
    if (!hasValidVisitorCookie) {
      headers.append(
        "Set-Cookie",
        getVisitorCookieHeader(visitorId),
      );
    }

    return Response.json(
      {
        message: "Your birthday wish has been submitted.",
        wish: {
          ...wish,
          photoUrl: storageKey
            ? `/api/public/websites/${encodeURIComponent(slug)}/guestbook/photos/${encodeURIComponent(wish.id)}`
            : null,
        },
      },
      {
        status: 201,
        headers,
      },
    );
  } catch (error) {
    console.error("Guestbook submission failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
      databaseCode: error.meta?.code,
      status: error.$metadata?.httpStatusCode,
    });

    if (!wishCreated && storageKey) {
      await deleteGuestPhoto(storageKey);
      storageKey = null;
    }

    if (isUniqueConstraintError(error)) {
      return errorResponse(
        "You've already left a wish for this round.",
        409,
      );
    }

    return errorResponse(
      "Your wish could not be submitted. Please try again.",
      500,
    );
  }
}
