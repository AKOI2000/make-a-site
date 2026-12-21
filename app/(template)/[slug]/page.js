import { notFound } from "next/navigation";
import { getPublishedWebsiteBySlug } from "@/lib/data/websites";
import { getTemplateById } from "@/lib/templates/registry";
import { hasTemplateComponent, renderTemplate } from "@/lib/templates/components";
import {
  buildShareMetadata,
  getTemplateShareImage,
  toMetaDescription,
} from "@/lib/site";

// Refresh a published website's cached page at most every 60 seconds.
export const revalidate = 60;

// Generate user-created pages on demand instead of snapshotting database
// slugs during deployment. Publishing invalidates the page cache below.
export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const website = await getPublishedWebsiteBySlug(slug);

  const template = website ? getTemplateById(website.templateId) : null;

  // Missing sites render the not-found page with a 200 status, because the
  // page streams behind loading.jsx; Next.js adds noindex to that page.
  if (!website || !template) {
    return {
      title: "Gift Website",
      description: "A personal gift website made with love.",
      robots: { index: false, follow: false },
    };
  }

  const title = website.title || "A Gift Website";
  const description = toMetaDescription(
    website.content?.intro?.message ||
      `A personal gift website made for ${website.content?.recipientName || "someone special"}.`,
  );
  const path = `/${encodeURIComponent(slug)}`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    // Gift websites contain personal names, messages and photos, so keep
    // them out of search results. Link previews still work: sharing apps
    // read Open Graph tags regardless of robots settings.
    robots: {
      index: false,
      follow: false,
    },
    ...buildShareMetadata({
      title,
      description,
      path,
      image: getTemplateShareImage(template, `${title} preview image`),
    }),
  };
}

export default async function Page({ params }) {
  const { slug } = await params;

  const website = await getPublishedWebsiteBySlug(slug);

  if (!website) notFound();


  if (!hasTemplateComponent(website.templateId)) {
    notFound();
  }

  const memories = website.assets
    .filter(
      (asset) => asset.sectionId === "memories" && asset.status === "READY",
    )
    .map((asset) => ({
      id: asset.id,
      imagelink:
        `/api/public/websites/${encodeURIComponent(website.slug)}/assets/${encodeURIComponent(asset.id)}` +
        `?sectionId=memories`,
      imageAlt: asset.altText || asset.caption || "A birthday memory",
      caption: asset.caption || "",
    }));

  const finalPhotographAsset = website.assets.find(
    (asset) =>
      asset.sectionId === "final-photograph" && asset.status === "READY",
  );

  const finalPhotograph = {
    ...website.content?.finalPhotograph,
    image: finalPhotographAsset
      ? `/api/public/websites/${encodeURIComponent(website.slug)}/assets/${encodeURIComponent(finalPhotographAsset.id)}` +
        `?sectionId=final-photograph`
      : "/final-photograph.jpeg",
    altText: finalPhotographAsset
      ? finalPhotographAsset.altText ||
        finalPhotographAsset.caption ||
        "A personal photograph"
      : "A personal photograph",
  };

  const guestbook = website.guestbook
    ? {
        id: website.guestbook.id,
        slug: website.slug,
        status: website.guestbook.status,
        wishCount: website.guestbook.wishCount,
        roundNumber: website.guestbook.roundNumber,
        // Only the current round is shown; earlier rounds stay archived.
        wishes: website.guestbook.wishes
          .filter((wish) => wish.roundNumber === website.guestbook.roundNumber)
          .map((wish) => ({
            id: wish.id,
            guestName: wish.guestName,
            message: wish.message,
            createdAt: wish.createdAt.toISOString(),
            photoUrl: wish.photoKey
              ? `/api/public/websites/${encodeURIComponent(website.slug)}/guestbook/photos/${encodeURIComponent(wish.id)}`
              : null,
          })),
      }
    : null;

  const content = {
    ...website.content,
    memories,
    finalPhotograph,
    guestbook,
  };

  return (
    <main>
      {await renderTemplate(website.templateId, {
        content,
        sections: website.sections,
      })}
    </main>
  );
}
