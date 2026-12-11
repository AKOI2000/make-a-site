"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/lib/auth-sessions";
import { getTemplateById } from "@/lib/templates/registry";
import { createWebsiteApi } from "@/lib/data/websites";
import { getSlugError } from "@/lib/slugs";
import { revalidateDashboard } from "@/lib/revalidate";
import { MAX_WEBSITES_PER_USER } from "@/lib/site";

// Errors are returned as { error } rather than thrown: Next.js hides thrown
// error messages from the browser in production builds.
export async function createWebsite(formData) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return { error: "You must be signed in to create a website." };
  }

  const recipientName = formData.get("recipientName")?.toString().trim();
  const title = formData.get("websiteTitle")?.toString().trim();
  const slug = formData.get("slug")?.toString().trim().toLowerCase();
  const templateId = formData.get("templateId")?.toString();

  if (!recipientName || !title || !slug || !templateId) {
    return { error: "Please complete all required fields." };
  }

  if (recipientName.length > 80 || title.length > 100) {
    return { error: "Please check your website details." };
  }

  const slugError = getSlugError(slug);

  if (slugError) {
    return { error: slugError };
  }

  const template = getTemplateById(templateId);

  if (!template) {
    return { error: "The selected template is not available." };
  }

  const existingWebsite = await prisma.giftWebsite.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (existingWebsite) {
    return { error: "That website address is already taken." };
  }

  let website;

  try {
    website = await createWebsiteApi({
      ownerId: userId,
      title,
      slug,
      template,
      recipientName,
    });
  } catch (error) {
    if (error?.code === "WEBSITE_LIMIT_REACHED") {
      return {
        error:
          `You've reached your limit of ${MAX_WEBSITES_PER_USER} websites. Delete an existing website before creating another.`,
      };
    }

    // Someone else claimed the same address between the check above
    // and the insert.
    if (error?.code === "P2002") {
      return { error: "That website address is already taken." };
    }

    console.error("Website creation failed:", {
      name: error?.name,
      message: error?.message,
      code: error?.code,
    });

    return { error: "Your website could not be created. Please try again." };
  }

  revalidateDashboard();

  return {
    redirectTo:`/dashboard/sites/${website.slug}/edit`,
  };
}

/**
 * Live check for the create form's address field.
 * Returns { available: true }, { available: false, message, suggestion? }
 * or { error }. The create action still re-checks on submit.
 */
export async function checkSlugAvailability(rawSlug) {
  const session = await getSession();

  if (!session?.user?.id) {
    return { error: "You must be signed in." };
  }

  const slug = String(rawSlug ?? "").trim().toLowerCase();
  const slugError = getSlugError(slug);

  if (slugError) {
    return { available: false, message: slugError };
  }

  // Check the slug and a few numbered alternatives in one query.
  const candidates = [slug, ...[2, 3, 4, 5, 6].map((n) => `${slug}-${n}`)]
    .filter((candidate) => !getSlugError(candidate));

  const taken = await prisma.giftWebsite.findMany({
    where: { slug: { in: candidates } },
    select: { slug: true },
  });
  const takenSlugs = new Set(taken.map((website) => website.slug));

  if (!takenSlugs.has(slug)) {
    return { available: true };
  }

  return {
    available: false,
    message: "That address is already taken.",
    suggestion: candidates.find((candidate) => !takenSlugs.has(candidate)) ?? null,
  };
}
