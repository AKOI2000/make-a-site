import { prisma } from "@/lib/prisma";
import { revalidatePublicWebsite } from "@/lib/revalidate";
import { deleteObjectQuietly } from "@/lib/storage";
import { validateWishText } from "@/lib/guestbook-rules";
import { VISITOR_COOKIE, isValidVisitorId } from "@/lib/guestbook-visitor";

export const runtime = "nodejs";

// A guest's own wish: edit its text or delete it. The guest is identified by
// the visitor cookie set when they sent it, and only while the guestbook is
// open and still on the same round.

function errorResponse(message, status) {
  return Response.json({ message }, { status });
}

async function findOwnWish(request, params) {
  const { slug } = await params;
  const visitorId = request.cookies?.get(VISITOR_COOKIE)?.value;

  if (!slug || !isValidVisitorId(visitorId)) {
    return { response: errorResponse("We couldn't find your wish.", 404) };
  }

  const guestbook = await prisma.giftGuestbook.findFirst({
    where: { website: { slug, status: "PUBLISHED" } },
    select: { id: true, status: true, roundNumber: true },
  });

  if (!guestbook) {
    return { response: errorResponse("We couldn't find your wish.", 404) };
  }

  if (guestbook.status !== "OPEN") {
    return {
      response: errorResponse(
        "The guestbook is closed, so wishes can't be changed now.",
        403,
      ),
    };
  }

  const wish = await prisma.giftWish.findFirst({
    where: {
      guestbookId: guestbook.id,
      roundNumber: guestbook.roundNumber,
      visitorId,
    },
    select: { id: true, photoKey: true },
  });

  if (!wish) {
    return { response: errorResponse("We couldn't find your wish.", 404) };
  }

  return { slug, guestbook, wish, visitorId };
}

// PATCH: change the name and message. The photo stays as it is.
export async function PATCH(request, { params }) {
  try {
    const { slug, wish, visitorId, response } = await findOwnWish(request, params);
    if (response) return response;

    let body;

    try {
      body = await request.json();
    } catch {
      return errorResponse("Invalid request body.", 400);
    }

    const { guestName, message, error } = validateWishText(body?.guestName, body?.message);

    if (error) return errorResponse(error, 400);

    const { count } = await prisma.giftWish.updateMany({
      where: { id: wish.id, visitorId },
      data: { guestName, message },
    });

    if (count === 0) return errorResponse("We couldn't find your wish.", 404);

    revalidatePublicWebsite(slug);

    return Response.json({ message: "Your wish was updated.", wish: { guestName, message } });
  } catch (error) {
    console.error("Guest wish update failed:", { name: error.name, message: error.message });
    return errorResponse("Your wish couldn't be updated. Please try again.", 500);
  }
}

// DELETE: remove the wish and free its space in the round.
export async function DELETE(request, { params }) {
  try {
    const { slug, guestbook, wish, visitorId, response } = await findOwnWish(request, params);
    if (response) return response;

    const deleted = await prisma.$transaction(async (tx) => {
      const { count } = await tx.giftWish.deleteMany({
        where: { id: wish.id, visitorId },
      });

      if (count === 0) return false;

      await tx.giftGuestbook.updateMany({
        where: {
          id: guestbook.id,
          roundNumber: guestbook.roundNumber,
          wishCount: { gt: 0 },
        },
        data: { wishCount: { decrement: 1 } },
      });

      return true;
    });

    if (!deleted) return errorResponse("We couldn't find your wish.", 404);

    await deleteObjectQuietly(wish.photoKey, "Guest photo cleanup after deletion");
    revalidatePublicWebsite(slug);

    return Response.json({ message: "Your wish was deleted." });
  } catch (error) {
    console.error("Guest wish deletion failed:", { name: error.name, message: error.message });
    return errorResponse("Your wish couldn't be deleted. Please try again.", 500);
  }
}
