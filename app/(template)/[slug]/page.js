
import { notFound } from "next/navigation";
import {
  getPublishedWebsiteBySlug,
  getPublishedWebsiteSlugs,
} from "@/lib/data/websites";
import { getTemplateById } from "@/lib/templates/registry";
import BirthdayClassic from "@/app/_template/birthday-classic/BirthdayClassic";

// Refresh a published website's cached page at most every 60 seconds.
export const revalidate = 60;

// Generate pages for published websites during the build.
export async function generateStaticParams() {
  const websites = await getPublishedWebsiteSlugs();

  return websites.map((website) => ({
    slug: website.slug,
  }));
}

// Allow published websites created after deployment to be generated
// when someone visits their URL for the first time.
export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const website = await getPublishedWebsiteBySlug(slug);

  if (!website || website.templateId !== "birthday-classic") {
    return {
      title: "Birthday Website",
      description: "A special birthday website with photos and memories.",
    };
  }

  const title = website.title || "Birthday Website";
  const description =
    website.content?.intro?.message ||
    `A personal birthday website for ${title}.`;

  const websiteUrl = `/${encodeURIComponent(slug)}`;

  return {
    title,
    description,
    alternates: {
      canonical: websiteUrl,
    },
    openGraph: {
      title,
      description,
      url: websiteUrl,
      siteName: "Make-A-Site",
      type: "website",
      images: [
        {
          url: "/birthday-classic-preview.png",
          width: 1200,
          height: 630,
          alt: `${title} preview image`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/birthday-classic-preview.png"],
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;

  const website = await getPublishedWebsiteBySlug(slug);

  if (!website) notFound();

  const template = getTemplateById(website.templateId);

  if (!template || website.templateId !== "birthday-classic") {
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
        guestbookEmail: website.guestbookEmail,
        wishes: website.guestbook.wishes.map((wish) => ({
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
      <BirthdayClassic content={content} sections={website.sections} />
    </main>
  );
}
