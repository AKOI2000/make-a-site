import { notFound, redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth-sessions";
import { prisma } from "@/lib/prisma";
import { getAssetVersion } from "@/lib/asset-version";
import { getUserWebsiteBySlug } from "@/lib/data/websites";
import { introContent } from "@/app/lib/content";
import { getDefaultSections } from "@/lib/templates/registry";
import { hasTemplateComponent, renderTemplate } from "@/lib/templates/components";
import "./preview.scss";

export const metadata = {
  // The preview layout's title template adds " | Make-A-Site Preview".
  title: "Website Preview",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PreviewWebsitePage({ params }) {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const { slug } = await params;

  const website = await getUserWebsiteBySlug(session.user.id, slug);

  if (!website) {
    notFound();
  }

  if (!hasTemplateComponent(website.templateId)) {
    notFound();
  }

  const [assets, guestbookRecord] = await Promise.all([
    prisma.giftAsset.findMany({
      where: {
        websiteId: website.id,
        ownerId: session.user.id,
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
        storageKey: true,
      },
    }),
    prisma.giftGuestbook.findUnique({
      where: {
        websiteId: website.id,
      },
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
    }),
  ]);

  const memoryAssets = assets.filter(
    (asset) => asset.sectionId === "memories",
  );

  const finalPhotographAsset = assets.find(
    (asset) => asset.sectionId === "final-photograph",
  );

  const guestbook = guestbookRecord
    ? {
        id: guestbookRecord.id,
        slug: website.slug,
        status: guestbookRecord.status,
        wishCount: guestbookRecord.wishCount,
        roundNumber: guestbookRecord.roundNumber,
        wishes: guestbookRecord.wishes
          .filter((wish) => wish.roundNumber === guestbookRecord.roundNumber)
          .map((wish) => ({
            id: wish.id,
            guestName: wish.guestName,
            message: wish.message,
            createdAt: wish.createdAt.toISOString(),
            photoUrl: wish.photoKey
              ? `/api/websites/${encodeURIComponent(website.id)}/guestbook/photos/${encodeURIComponent(wish.id)}`
              : null,
          })),
      }
    : null;

  const content = {
    ...website.content,

    intro: {
      message: website.content?.intro?.message ?? introContent.message,
    },

    envelope: website.content?.envelope,

    memories: memoryAssets.map((asset) => ({
      id: asset.id,
      imagelink: `/api/websites/${encodeURIComponent(website.id)}/assets/${encodeURIComponent(asset.id)}?sectionId=memories&v=${getAssetVersion(asset.storageKey)}`,
      imageAlt: asset.altText || asset.caption || "A birthday memory",
      caption: asset.caption || "",
    })),

    guestbook,

    finalPhotograph: {
      ...website.content?.finalPhotograph,

      ...(finalPhotographAsset
        ? {
            image: `/api/websites/${encodeURIComponent(website.id)}/assets/${encodeURIComponent(finalPhotographAsset.id)}?sectionId=final-photograph&v=${getAssetVersion(finalPhotographAsset.storageKey)}`,
            altText:
              finalPhotographAsset.altText ||
              finalPhotographAsset.caption ||
              "A personal photograph",
          }
        : {}),
    },
  };

  const sections =
    Array.isArray(website.sections) && website.sections.length > 0
      ? website.sections
      : getDefaultSections(website.templateId);

  return (
    <main className="website-preview">
      {await renderTemplate(website.templateId, {
        content,
        sections,
        isPreview: true,
      })}
    </main>
  );
}
