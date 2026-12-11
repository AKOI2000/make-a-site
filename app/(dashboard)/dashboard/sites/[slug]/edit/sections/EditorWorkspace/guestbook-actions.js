"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePublicWebsite } from "@/lib/revalidate";
import { getSession } from "@/app/lib/auth-sessions";

// These actions return { error } instead of throwing, because Next.js hides
// thrown error messages from the browser in production builds.

const GUESTBOOK_SELECT = {
  status: true,
  wishCount: true,
  roundNumber: true,
};

async function getOwnedWebsite(websiteId) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return { error: "You must be signed in to edit this website." };
  }

  if (typeof websiteId !== "string" || !websiteId) {
    return { error: "Invalid website." };
  }

  const website = await prisma.giftWebsite.findFirst({
    where: {
      id: websiteId,
      ownerId: userId,
    },
    select: {
      id: true,
      slug: true,
    },
  });

  if (!website) {
    return { error: "Website not found or access denied." };
  }

  return { website };
}

export async function setGuestbookStatus(websiteId, isOpen) {
  if (typeof isOpen !== "boolean") {
    return { error: "Invalid guestbook status." };
  }

  try {
    const { website, error } = await getOwnedWebsite(websiteId);

    if (error) return { error };

    const status = isOpen ? "OPEN" : "CLOSED";

    // Older websites may not have a guestbook record yet.
    const guestbook = await prisma.giftGuestbook.upsert({
      where: {
        websiteId: website.id,
      },
      create: {
        websiteId: website.id,
        status,
        wishCount: 0,
        roundNumber: 1,
      },
      update: {
        status,
      },
      select: GUESTBOOK_SELECT,
    });

    revalidatePublicWebsite(website.slug);

    return { success: true, guestbook };
  } catch (error) {
    console.error("Guestbook status update failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
    });

    return { error: "The guestbook could not be updated. Please try again." };
  }
}

export async function startNewGuestbookRound(websiteId) {
  try {
    const { website, error } = await getOwnedWebsite(websiteId);

    if (error) return { error };

    // Previous rounds' wishes are kept in the database (and removed with
    // the website); the public site only shows the current round.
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
      update: {
        roundNumber: {
          increment: 1,
        },
        wishCount: 0,
        status: "OPEN",
      },
      select: GUESTBOOK_SELECT,
    });

    revalidatePublicWebsite(website.slug);

    return { success: true, guestbook };
  } catch (error) {
    console.error("Guestbook round reset failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
    });

    return {
      error: "A new guestbook round could not be started. Please try again.",
    };
  }
}
