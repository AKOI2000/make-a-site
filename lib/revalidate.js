import { revalidatePath } from "next/cache";

/**
 * Clears the cached public pages for a website so visitors see changes
 * (edits, new photos, guestbook updates, deletion) immediately rather than
 * when the page's revalidation window expires. Safe to call for drafts.
 */
export function revalidatePublicWebsite(slug) {
  if (!slug) return;

  revalidatePath(`/${slug}`);
  revalidatePath(`/${slug}/guestbook`);
}
