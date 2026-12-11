import { cache } from "react";
import { prisma } from "@/lib/prisma";

import { MAX_WEBSITES_PER_USER } from "@/lib/site";

export async function getUserWebsites(userId, limit) {
  if (!userId) {
    throw new Error("A user ID is required to fetch websites.");
  }

  const websites = await prisma.giftWebsite.findMany({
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
      guestbook: {
        // wishCount is the current round's count; a new round resets it.
        select: {
          status: true,
          wishCount: true,
        },
      },
    },
  });

  return websites.map(({ guestbook, ...website }) => ({
    ...website,
    guestbookStatus: guestbook?.status ?? null,
    wishCount: guestbook?.wishCount ?? 0,
  }));
}

// Just enough for the dashboard sidebar's list of sites.
export async function getUserWebsiteLinks(userId) {
  if (!userId) return [];

  return prisma.giftWebsite.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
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

  const sections = template.defaultSections ?? [];

  const content = {
    ...(template.defaultContent ?? {}),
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
                  status: "OPEN",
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
      guestbook: {
        select: {
          status: true,
          wishCount: true,
          roundNumber: true,
        },
      },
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

      // Never select owner or guestbook email here: this data is rendered
      // on public pages and passed to client components.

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
              roundNumber: true,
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