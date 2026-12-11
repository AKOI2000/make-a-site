
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/lib/auth-sessions";
import { getTemplateById } from "@/lib/templates/registry";
import { ActionError, runAction } from "@/app/lib/action-result";
import { revalidateDashboard, revalidatePublicWebsite } from "@/lib/revalidate";

// Returns { success: true } or { error } (see runAction).
export async function publishWebsite(websiteId) {
  return runAction(() => publishWebsiteImpl(websiteId));
}

async function publishWebsiteImpl(websiteId) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to publish this website.");
  }

  if (typeof websiteId !== "string" || !websiteId) {
    throw new ActionError("Invalid website.");
  }

  const website = await prisma.giftWebsite.findFirst({
    where: {
      id: websiteId,
      ownerId: userId,
    },
    select: {
      id: true,
      slug: true,
      templateId: true,
      status: true,
    },
  });

  if (!website) {
    throw new ActionError("Website not found or access denied.");
  }

  const template = getTemplateById(website.templateId);

  if (!template) {
    throw new ActionError("The website template is not available.");
  }

  if (website.status === "PUBLISHED") {
    revalidatePublicWebsite(website.slug);
    return { success: true, alreadyPublished: true };
  }

  await prisma.giftWebsite.update({
    where: {
      id: website.id,
    },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  revalidatePublicWebsite(website.slug);
  revalidateDashboard();

  return { success: true };
}
