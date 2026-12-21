import { createElement } from "react";
import { getTemplateFontVariables } from "@/app/fonts";

// Lazy loaders so each gift site, demo, and preview only loads and ships
// the single template it actually renders, paired with only its own fonts.
const templateLoaders = {
  "birthday-classic": () =>
    import("@/app/_template/birthday-classic/BirthdayClassic"),
  "sunlit-linen": () => import("@/app/_template/sunlit-linen/SunlitLinen"),
  "birthday-issue": () =>
    import("@/app/_template/birthday-issue/BirthdayIssue"),
  "velvet-celebration": () =>
    import("@/app/_template/velvet-celebration/VelvetCelebration"),
};

export function hasTemplateComponent(templateId) {
  return Object.hasOwn(templateLoaders, templateId);
}

/** Lazily loads and renders a website with its template and scoped fonts. */
export async function renderTemplate(templateId, props) {
  const load = templateLoaders[templateId];
  if (!load) return null;

  const { default: Component } = await load();
  const fontClass = getTemplateFontVariables(templateId);

  return createElement(
    "div",
    { className: fontClass },
    createElement(Component, props),
  );
}
