"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/lib/auth-sessions";
import { ActionError, runAction } from "@/app/lib/action-result";
import { getSlugError } from "@/lib/slugs";
import { revalidateDashboard, revalidatePublicWebsite } from "@/lib/revalidate";

/**
 * Live check for the editor's address field, ignoring the website currently being edited.
 * Returns { available: true }, { available: false, message, suggestion? } or { error }.
 */
export async function checkSlugAvailabilityForWebsite(rawSlug, websiteId) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return { error: "You must be signed in." };
  }

  const slug = String(rawSlug ?? "").trim().toLowerCase();
  const slugError = getSlugError(slug);

  if (slugError) {
    return { available: false, message: slugError };
  }

  const candidates = [slug, ...[2, 3, 4, 5, 6].map((n) => `${slug}-${n}`)].filter(
    (candidate) => !getSlugError(candidate),
  );

  const taken = await prisma.giftWebsite.findMany({
    where: {
      slug: { in: candidates },
      ...(typeof websiteId === "string" && websiteId
        ? { NOT: { id: websiteId } }
        : {}),
    },
    select: { slug: true },
  });
  const takenSlugs = new Set(taken.map((website) => website.slug));

  if (!takenSlugs.has(slug)) {
    return { available: true };
  }

  return {
    available: false,
    message: "That address is already taken.",
    suggestion:
      candidates.find((candidate) => !takenSlugs.has(candidate)) ?? null,
  };
}

// Returns { success: true, title, slug, recipientName, slugChanged } or { error }.
export async function saveWebsiteDetails(websiteId, submitted) {
  return runAction(() => saveWebsiteDetailsImpl(websiteId, submitted));
}

async function saveWebsiteDetailsImpl(websiteId, submitted) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to edit this website.");
  }

  if (
    typeof websiteId !== "string" ||
    !submitted ||
    typeof submitted !== "object" ||
    Array.isArray(submitted)
  ) {
    throw new ActionError("Invalid website details.");
  }

  const recipientName = String(submitted.recipientName ?? "").trim();
  const title = String(submitted.title ?? "").trim();
  const slug = String(submitted.slug ?? "").trim().toLowerCase();

  if (!recipientName || recipientName.length > 80) {
    throw new ActionError("Recipient name must be between 1 and 80 characters.");
  }

  if (!title || title.length > 100) {
    throw new ActionError("Title must be between 1 and 100 characters.");
  }

  const slugError = getSlugError(slug);
  if (slugError) {
    throw new ActionError(slugError);
  }

  const website = await prisma.giftWebsite.findFirst({
    where: {
      id: websiteId,
      ownerId: userId,
    },
    select: {
      id: true,
      slug: true,
      title: true,
      content: true,
    },
  });

  if (!website) {
    throw new ActionError("Website not found or access denied.");
  }

  const slugChanged = slug !== website.slug;

  if (slugChanged) {
    const existing = await prisma.giftWebsite.findFirst({
      where: {
        slug,
        NOT: { id: website.id },
      },
      select: { id: true },
    });

    if (existing) {
      throw new ActionError("That website address is already taken.");
    }
  }

  const existingContent =
    website.content &&
    typeof website.content === "object" &&
    !Array.isArray(website.content)
      ? website.content
      : {};

  try {
    await prisma.giftWebsite.update({
      where: { id: website.id },
      data: {
        title,
        slug,
        content: {
          ...existingContent,
          recipientName,
        },
      },
    });
  } catch (error) {
    if (error?.code === "P2002") {
      throw new ActionError("That website address is already taken.");
    }
    throw error;
  }

  if (slugChanged) {
    revalidatePublicWebsite(website.slug);
  }
  revalidatePublicWebsite(slug);
  revalidateDashboard();

  return {
    success: true,
    title,
    slug,
    recipientName,
    slugChanged,
  };
}
