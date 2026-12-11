import { createElement } from "react";
import BirthdayClassic from "@/app/_template/birthday-classic/BirthdayClassic";
import birthdayClassic from "@/app/_template/birthday-classic/config";

// Maps template IDs to the component that renders a website.
// Import this only from server components that render a site (the public
// page and the preview); client components should use the registry.
const templateComponents = {
  [birthdayClassic.id]: BirthdayClassic,
};

export function hasTemplateComponent(templateId) {
  return Object.hasOwn(templateComponents, templateId);
}

/** Renders a website with its template, or null for an unknown template. */
export function renderTemplate(templateId, props) {
  const component = templateComponents[templateId];

  return component ? createElement(component, props) : null;
}
