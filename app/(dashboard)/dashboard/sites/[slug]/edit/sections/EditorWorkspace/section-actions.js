
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/lib/auth-sessions";
import { ActionError, runAction } from "@/app/lib/action-result";
import { revalidatePublicWebsite } from "@/lib/revalidate";
import { getTemplateById } from "@/lib/templates/registry";

// Returns { success: true } or { error } (see runAction).
export async function saveWebsiteSections(websiteId, submittedSections) {
  return runAction(() =>
    saveWebsiteSectionsImpl(websiteId, submittedSections),
  );
}

async function saveWebsiteSectionsImpl(websiteId, submittedSections) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to edit this website.");
  }

  if (
    typeof websiteId !== "string" ||
    !Array.isArray(submittedSections)
  ) {
    throw new ActionError("Invalid section update.");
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
    },
  });

  if (!website) {
    throw new ActionError("Website not found or access denied.");
  }

  const template = getTemplateById(website.templateId);

  if (!template) {
    throw new ActionError("The website template is not available.");
  }

  const defaults = template.defaultSections ?? [];

  if (defaults.length === 0 || submittedSections.length !== defaults.length) {
    throw new ActionError("Invalid section configuration.");
  }

  const submittedById = new Map();

  for (const section of submittedSections) {
    if (
      !section ||
      typeof section.id !== "string" ||
      submittedById.has(section.id) ||
      typeof section.visible !== "boolean" ||
      !Number.isInteger(section.order)
    ) {
      throw new ActionError("Invalid section configuration.");
    }

    submittedById.set(section.id, section);
  }

  const sections = defaults.map((defaultSection) => {
    const submitted = submittedById.get(defaultSection.id);

    if (!submitted || submitted.order < 0 || submitted.order >= defaults.length) {
      throw new ActionError("Invalid section configuration.");
    }

    return {
      id: defaultSection.id,
      label: defaultSection.label,
      visible: submitted.visible,
      order: submitted.order,
    };
  });

  const orders = sections.map((section) => section.order);

  if (new Set(orders).size !== defaults.length) {
    throw new ActionError("Section positions must be unique.");
  }

  sections.sort((a, b) => a.order - b.order);

  const normalisedSections = sections.map((section, order) => ({
    ...section,
    order,
  }));

  await prisma.giftWebsite.update({
    where: {
      id: website.id,
    },
    data: {
      sections: normalisedSections,
    },
  });

  revalidatePublicWebsite(website.slug);

  return { success: true };
}
