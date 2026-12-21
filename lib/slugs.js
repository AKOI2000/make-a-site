// Website addresses live at the root ("/<slug>"), so they share a namespace
// with the app's own routes. App routes always win, which would make a site
// with a clashing slug unreachable. Shared by the create action (enforcement)
// and the create form (instant feedback).

export const SLUG_MAX_LENGTH = 60;

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const RESERVED_SLUGS = new Set([
  // Routes that exist today. Add any new top-level route here.
  "api",
  "dashboard",
  "privacy",
  "signin",

  // Likely future routes and generic names.
  "about",
  "account",
  "admin",
  "app",
  "assets",
  "auth",
  "blog",
  "contact",
  "demo",
  "edit",
  "faq",
  "help",
  "home",
  "login",
  "logout",
  "new",
  "opengraph-image",
  "preview",
  "pricing",
  "public",
  "register",
  "robots",
  "settings",
  "signout",
  "signup",
  "sitemap",
  "static",
  "support",
  "templates",
  "terms",
  "twitter-image",
  "www",
]);

export function isReservedSlug(slug) {
  return RESERVED_SLUGS.has(slug);
}

/**
 * Returns an error message for an invalid slug, or null if it is valid.
 * Expects a slug that is already trimmed and lowercased.
 */
export function getSlugError(slug) {
  if (!slug) {
    return "Please enter a website address.";
  }

  if (slug.length > SLUG_MAX_LENGTH) {
    return `The website address must be ${SLUG_MAX_LENGTH} characters or fewer.`;
  }

  if (!SLUG_PATTERN.test(slug)) {
    return "Use only lowercase letters, numbers and single hyphens.";
  }

  if (isReservedSlug(slug)) {
    return "That website address is reserved. Please choose another.";
  }

  return null;
}
