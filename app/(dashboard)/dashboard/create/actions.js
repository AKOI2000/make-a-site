"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/lib/auth-sessions";
import { getTemplateById } from "@/lib/templates/registry";
import { createWebsiteApi } from "@/lib/data/websites";
import { getSlugError } from "@/lib/slugs";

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
          "You've reached your limit of 5 websites. Delete an existing website before creating another.",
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

  return {
    redirectTo: `/dashboard/sites/${website.slug}/edit`,
  };
}
