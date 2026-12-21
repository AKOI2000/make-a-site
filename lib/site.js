// Site-wide SEO settings and helpers.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://make-a-site.alausayinka.workers.dev"
).replace(/\/$/, "");

export const SITE_NAME = "Make-A-Site";

export const SUPPORT_URL = "https://selar.com/showlove/alausa";

// How many gift websites one account may own.
export const MAX_WEBSITES_PER_USER = 5;

export const SITE_DESCRIPTION =
  "Create beautiful, heartfelt gift websites filled with photos, memories and messages for the people you love.";

// Shared image for Make-A-Site's own pages. 1200 x 630, under 300 KB.
export const DEFAULT_SHARE_IMAGE = {
  url: "/makeasite-preview.png",
  width: 1200,
  height: 630,
  alt: "Make-A-Site: personalised birthday gift websites",
};

/** The share image for a website, from its template's previewImage. */
export function getTemplateShareImage(template, alt) {
  if (!template?.previewImage) return DEFAULT_SHARE_IMAGE;

  return {
    url: template.previewImage,
    width: template.previewImageWidth ?? 1200,
    height: template.previewImageHeight ?? 630,
    alt,
  };
}

/** Shortens text for meta descriptions, breaking at a word. */
export function toMetaDescription(text, maxLength = 160) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();

  if (clean.length <= maxLength) return clean;

  const cut = clean.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");

  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/**
 * Open Graph and Twitter metadata for a page.
 *
 * A page's `openGraph` replaces its parent's entirely (it is not merged),
 * so every field is set here. Relative URLs resolve against metadataBase.
 */
export function buildShareMetadata({
  title,
  description,
  path,
  image = DEFAULT_SHARE_IMAGE,
}) {
  // Pass image: null to leave images to an opengraph-image file in the
  // route segment (a page's own images would take precedence over it).
  const images = image ? { images: [image] } : {};

  return {
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_GB",
      type: "website",
      ...images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...images,
    },
  };
}
