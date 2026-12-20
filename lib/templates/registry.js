import birthdayClassic from "@/app/_template/birthday-classic/config";
import sunlitLinen from "@/app/_template/sunlit-linen/config";
import birthdayIssue from "@/app/_template/birthday-issue/config";
import velvetCelebration from "@/app/_template/velvet-celebration/config";

// Template metadata (plain data, safe for client components).
// To add a template: create its config.js and add it to this list, then
// register its component in lib/templates/components.js.
export const templates = [
  birthdayClassic,
  sunlitLinen,
  birthdayIssue,
  velvetCelebration,
];

// Pre-selected when creating a website.
export const DEFAULT_TEMPLATE_ID = templates[0].id;

export function getTemplateById(templateId) {
  return templates.find((template) => template.id === templateId) ?? null;
}

/** The template's default section list, or [] for an unknown template. */
export function getDefaultSections(templateId) {
  return getTemplateById(templateId)?.defaultSections ?? [];
}

/** Whether the template lets the editor change a given content block. */
export function templateSupportsContent(templateId, contentKey) {
  return Boolean(
    getTemplateById(templateId)?.editableContent?.includes(contentKey),
  );
}
