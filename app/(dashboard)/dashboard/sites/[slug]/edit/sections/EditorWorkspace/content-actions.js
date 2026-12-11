
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/lib/auth-sessions";
import { ActionError, runAction } from "@/app/lib/action-result";
import { revalidatePublicWebsite } from "@/lib/revalidate";
import { templateSupportsContent } from "@/lib/templates/registry";

// Each action returns { success: true } or { error } (see runAction).

export async function saveIntroduction(websiteId, message) {
  return runAction(() => saveIntroductionImpl(websiteId, message));
}

export async function saveEnvelope(websiteId, submittedEnvelope) {
  return runAction(() => saveEnvelopeImpl(websiteId, submittedEnvelope));
}

export async function saveGuestbookEmail(websiteId, email) {
  return runAction(() => saveGuestbookEmailImpl(websiteId, email));
}

export async function saveFinalPhotograph(websiteId, submittedContent) {
  return runAction(() =>
    saveFinalPhotographImpl(websiteId, submittedContent),
  );
}

const MAX_EDITOR_TEXT_LENGTH = 800;

async function saveIntroductionImpl(websiteId, message) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to edit this website.");
  }

  if (typeof websiteId !== "string" || typeof message !== "string") {
    throw new ActionError("Invalid introduction content.");
  }

  const trimmedMessage = message.trim();

  if (!trimmedMessage || trimmedMessage.length > MAX_EDITOR_TEXT_LENGTH) {
    throw new ActionError(
      "The introduction must contain between 1 and 800 characters."
    );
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
      content: true,
    },
  });

  if (!website) {
    throw new ActionError("Website not found or access denied.");
  }

  if (!templateSupportsContent(website.templateId, "intro")) {
    throw new ActionError("This template does not support this content.");
  }

  const existingContent =
    website.content &&
    typeof website.content === "object" &&
    !Array.isArray(website.content)
      ? website.content
      : {};

  const existingIntro =
    existingContent.intro &&
    typeof existingContent.intro === "object" &&
    !Array.isArray(existingContent.intro)
      ? existingContent.intro
      : {};

  await prisma.giftWebsite.update({
    where: {
      id: website.id,
    },
    data: {
      content: {
        ...existingContent,
        intro: {
          ...existingIntro,
          message: trimmedMessage,
        },
      },
    },
  });

  revalidatePublicWebsite(website.slug);

  return { success: true };
}

async function saveEnvelopeImpl(websiteId, submittedEnvelope) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to edit this website.");
  }

  if (
    typeof websiteId !== "string" ||
    !submittedEnvelope ||
    typeof submittedEnvelope !== "object" ||
    Array.isArray(submittedEnvelope)
  ) {
    throw new ActionError("Invalid birthday letter content.");
  }

  if (
    !Array.isArray(submittedEnvelope.paragraphs) ||
    submittedEnvelope.paragraphs.length !== 2
  ) {
    throw new ActionError("The birthday letter must have exactly two paragraphs.");
  }

  const paragraphs = submittedEnvelope.paragraphs.map(
    (paragraph, index) => {
      if (typeof paragraph !== "string") {
        throw new ActionError(
          `Invalid birthday letter paragraph ${index + 1}.`
        );
      }

      const trimmedParagraph = paragraph.trim();

      if (
        !trimmedParagraph ||
        trimmedParagraph.length > MAX_EDITOR_TEXT_LENGTH
      ) {
        throw new ActionError(
          "Each birthday letter paragraph must contain between 1 and 800 characters."
        );
      }

      return trimmedParagraph;
    }
  );

  const website = await prisma.giftWebsite.findFirst({
    where: {
      id: websiteId,
      ownerId: userId,
    },
    select: {
      id: true,
      slug: true,
      templateId: true,
      content: true,
    },
  });

  if (!website) {
    throw new ActionError("Website not found or access denied.");
  }

  if (!templateSupportsContent(website.templateId, "envelope")) {
    throw new ActionError("This template does not support this content.");
  }

  const existingContent =
    website.content &&
    typeof website.content === "object" &&
    !Array.isArray(website.content)
      ? website.content
      : {};

  const existingEnvelope =
    existingContent.envelope &&
    typeof existingContent.envelope === "object" &&
    !Array.isArray(existingContent.envelope)
      ? existingContent.envelope
      : {};

  await prisma.giftWebsite.update({
    where: {
      id: website.id,
    },
    data: {
      content: {
        ...existingContent,
        envelope: {
          ...existingEnvelope,
          paragraphs,
        },
      },
    },
  });

  revalidatePublicWebsite(website.slug);

  return { success: true };
}

async function saveGuestbookEmailImpl(websiteId, email) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to edit this website.");
  }

  if (typeof websiteId !== "string" || typeof email !== "string") {
    throw new ActionError("Invalid guestbook email.");
  }

  const trimmedEmail = email.trim();

  if (trimmedEmail.length > 254) {
    throw new ActionError("The email address cannot exceed 254 characters.");
  }

  if (
    trimmedEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
  ) {
    throw new ActionError("Please enter a valid email address.");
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

  await prisma.giftWebsite.update({
    where: {
      id: website.id,
    },
    data: {
      guestbookEmail: trimmedEmail || null,
    },
  });

  revalidatePublicWebsite(website.slug);

  return { success: true };
}

async function saveFinalPhotographImpl(websiteId, submittedContent) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ActionError("You must be signed in to edit this website.");
  }

  if (
    typeof websiteId !== "string" ||
    !submittedContent ||
    typeof submittedContent !== "object" ||
    Array.isArray(submittedContent)
  ) {
    throw new ActionError("Invalid final photograph content.");
  }

  const finalPhotographContent = {};

  const fieldLimits = {
    line1: 24,
    line2: 46,
  };

  for (const [field, maxLength] of Object.entries(fieldLimits)) {
    const value = submittedContent[field];

    if (typeof value !== "string") {
      throw new ActionError(`Invalid final photograph ${field}.`);
    }

    const trimmedValue = value.trim();

    if (!trimmedValue || trimmedValue.length > maxLength) {
      throw new ActionError(
        `Final photograph ${field} must contain between 1 and ${maxLength} characters.`
      );
    }

    finalPhotographContent[field] = trimmedValue;
  }

  const imageAssetId = submittedContent.imageAssetId;

  if (
    imageAssetId !== null &&
    imageAssetId !== undefined &&
    typeof imageAssetId !== "string"
  ) {
    throw new ActionError("Invalid final photograph image.");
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
      content: true,
    },
  });

  if (!website) {
    throw new ActionError("Website not found or access denied.");
  }

  if (!templateSupportsContent(website.templateId, "finalPhotograph")) {
    throw new ActionError("This template does not support this content.");
  }

  if (typeof imageAssetId === "string" && imageAssetId.trim()) {
    const imageAsset = await prisma.giftAsset.findFirst({
      where: {
        id: imageAssetId,
        websiteId: website.id,
        ownerId: userId,
        sectionId: "final-photograph",
        status: "READY",
      },
      select: {
        id: true,
      },
    });

    if (!imageAsset) {
      throw new ActionError(
        "The selected image was not found in Final Photograph."
      );
    }

    finalPhotographContent.imageAssetId = imageAsset.id;
  } else {
    finalPhotographContent.imageAssetId = null;
  }

  const existingContent =
    website.content &&
    typeof website.content === "object" &&
    !Array.isArray(website.content)
      ? website.content
      : {};

  const existingFinalPhotograph =
    existingContent.finalPhotograph &&
    typeof existingContent.finalPhotograph === "object" &&
    !Array.isArray(existingContent.finalPhotograph)
      ? existingContent.finalPhotograph
      : {};

  await prisma.giftWebsite.update({
    where: {
      id: website.id,
    },
    data: {
      content: {
        ...existingContent,
        finalPhotograph: {
          ...existingFinalPhotograph,
          ...finalPhotographContent,
        },
      },
    },
  });

  revalidatePublicWebsite(website.slug);

  return { success: true };
}
