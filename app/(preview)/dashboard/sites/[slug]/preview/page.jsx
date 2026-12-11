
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

  const assets = await prisma.giftAsset.findMany({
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
  });

  const memoryAssets = assets.filter(
    (asset) => asset.sectionId === "memories",
  );

  const finalPhotographAsset = assets.find(
    (asset) => asset.sectionId === "final-photograph",
  );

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
      {renderTemplate(website.templateId, {
        content,
        sections,
        isPreview: true,
      })}
    </main>
  );
}
