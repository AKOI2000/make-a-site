"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/lib/auth-sessions";
import { ActionError, runAction } from "@/app/lib/action-result";
import { revalidateDashboard, revalidatePublicWebsite } from "@/lib/revalidate";
import { getTemplateById } from "@/lib/templates/registry";

// Returns { success: true, templateId, sections } or { error } (see runAction).
export async function saveWebsiteTemplate(websiteId, templateId) {
  return runAction(() => saveWebsiteTemplateImpl(websiteId, templateId));
}

function mergeSectionsForTemplate(existingSections, defaultSections) {
  const existingById = new Map();

  if (Array.isArray(existingSections)) {
    for (const section of existingSections) {
      if (section && typeof section.id === "string") {
        existingById.set(section.id, section);
      }
    }
  }

  const merged = defaultSections.map((defaultSection, fallbackOrder) => {
    const previous = existingById.get(defaultSection.id);

    return {
      id: defaultSection.id,
      label: defaultSection.label,
      visible:
        typeof previous?.visible === "boolean"
          ? previous.visible
          : defaultSection.visible,
      order: Number.isInteger(previous?.order)
        ? previous.order
        : fallbackOrder,
    };
  });

  merged.sort((a, b) => a.order - b.order);

  return merged.map((section, order) => ({
    ...section,
    order,
  }));
}

async function saveWebsiteTemplateImpl(websiteId, templateId) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to edit this website.");
  }

  if (typeof websiteId !== "string" || typeof templateId !== "string") {
    throw new ActionError("Invalid template selection.");
  }

  const template = getTemplateById(templateId);

  if (!template) {
    throw new ActionError("The selected template is not available.");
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
      sections: true,
    },
  });

  if (!website) {
    throw new ActionError("Website not found or access denied.");
  }

  const sections = mergeSectionsForTemplate(
    website.sections,
    template.defaultSections ?? [],
  );

  await prisma.giftWebsite.update({
    where: {
      id: website.id,
    },
    data: {
      templateId: template.id,
      templateVersion: template.version,
      occasionType: template.occasion,
      sections,
    },
  });

  revalidatePublicWebsite(website.slug);
  revalidateDashboard();

  return {
    success: true,
    templateId: template.id,
    sections,
  };
}
