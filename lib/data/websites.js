import { cache } from "react";
import { prisma } from "@/lib/prisma";
import birthdayClassicSections from "@/app/_template/birthday-classic/sections";
import { defaultBirthdayContent } from "@/app/lib/content";

const MAX_WEBSITES_PER_USER = 5;

export async function getUserWebsites(userId, limit) {
  if (!userId) {
    throw new Error("A user ID is required to fetch websites.");
  }

  return prisma.giftWebsite.findMany({
    where: {
      ownerId: userId,
    },
    orderBy: {
      updatedAt: "desc",
    },
    ...(limit ? { take: limit } : {}),
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      updatedAt: true,
      templateId: true,
    },
  });
}

export async function createWebsiteApi({
  ownerId,
  title,
  slug,
  template,
  recipientName,
}) {
  if (!ownerId) {
    throw new Error("A user ID is required to create a website.");
  }

  const isBirthdayClassic = template.id === "birthday-classic";

  const sections = isBirthdayClassic ? birthdayClassicSections : [];

  const content = isBirthdayClassic
    ? {
        ...defaultBirthdayContent,
        recipientName,
      }
    : {
        recipientName,
      };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const websiteCount = await tx.giftWebsite.count({
            where: {
              ownerId,
            },
          });

          if (websiteCount >= MAX_WEBSITES_PER_USER) {
            const error = new Error(
              `You can create a maximum of ${MAX_WEBSITES_PER_USER} websites.`,
            );

            error.code = "WEBSITE_LIMIT_REACHED";

            throw error;
          }

          return tx.giftWebsite.create({
            data: {
              ownerId,
              title,
              slug,
              occasionType: template.occasion,
              templateId: template.id,
              templateVersion: template.version,
              status: "DRAFT",
              content,
              sections,
              guestbook: {
                create: {
                  status: "CLOSED",
                  wishCount: 0,
                  roundNumber: 1,
                },
              },
            },
            select: {
              slug: true,
            },
          });
        },
        {
          isolationLevel: "Serializable",
        },
      );
    } catch (error) {
      if (error?.code !== "P2034" || attempt === 2) {
        throw error;
      }
    }
  }
}

export async function getUserWebsiteBySlug(userId, slug) {
  if (!userId || !slug) {
    throw new Error("A user ID and website slug are required.");
  }

  return prisma.giftWebsite.findFirst({
    where: {
      ownerId: userId,
      slug,
    },
    select: {
      id: true,
      ownerId: true,
      title: true,
      slug: true,
      status: true,
      content: true,
      sections: true,
      templateId: true,
      templateVersion: true,
      updatedAt: true,
      guestbookEmail: true,
    },
  });
}

/**
 * Retrieves a published website.
 *
 * React cache deduplicates calls made with the same slug
 * during the same server render.
 *
 * This is request-level memoisation, not persistent caching.
 */
export const getPublishedWebsiteBySlug = cache(async (slug) => {
  if (!slug) {
    throw new Error("A website slug is required.");
  }

  return prisma.giftWebsite.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      content: true,
      sections: true,
      templateId: true,
      templateVersion: true,
      publishedAt: true,
      guestbookEmail: true,

      owner: {
        select: {
          email: true,
        },
      },

      assets: {
        where: {
          status: "READY",
        },
        orderBy: {
          sortOrder: "asc",
        },
        select: {
          id: true,
          sectionId: true,
          altText: true,
          caption: true,
          sortOrder: true,
          status: true,
        },
      },

      guestbook: {
        select: {
          id: true,
          status: true,
          wishCount: true,
          roundNumber: true,
          wishes: {
            orderBy: {
              createdAt: "asc",
            },
            select: {
              id: true,
              guestName: true,
              message: true,
              photoKey: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });
});

/**
 * Retrieves the slugs of all published websites.
 *
 * Used by generateStaticParams() to identify
 * published websites that can be generated at build time.
 */
export async function getPublishedWebsiteSlugs() {
  const websites = await prisma.giftWebsite.findMany({
    where: {
      status: "PUBLISHED",
    },
    select: {
      slug: true,
    },
  });

  return websites;
}