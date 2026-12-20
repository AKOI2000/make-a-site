import sections from "./sections";
import { defaultBirthdayContent } from "@/app/lib/content";

// Everything the app needs to know about this template, as plain data.
// This file is imported by client components, so keep React components and
// server-only code out of it (components are registered in
// lib/templates/components.js).
const birthdayClassic = {
  id: "birthday-classic",
  name: "Birthday Classic",
  occasion: "BIRTHDAY",
  version: 1,
  description:
    "A birthday experience with a welcome, envelope, photos and birthday wishes.",

  // Suggested website title on the create form, from the recipient's name.
  suggestTitle: (name) => `${name}'s Birthday Website`,

  // Used in the dashboard and as the social share image (Open Graph and
  // Twitter) for websites made with this template. Keep it 1200 x 630 and
  // under ~300 KB: WhatsApp skips larger preview images.
  previewImage: "/birthday-classic-preview.jpg",
  previewImageWidth: 1200,
  previewImageHeight: 630,

  // Section order and visibility for a new website.
  defaultSections: sections,

  // Starter content for a new website.
  defaultContent: defaultBirthdayContent,

  // The guestbook page's colours and fonts, so guests feel they are on the
  // same site. Any key left out uses the guestbook's neutral light theme
  // (see guestbook.scss). Fonts are the CSS variables from app/fonts.js.
  guestbookTheme: {
    background: "#0a0a0a",
    surface: "#1c1c1c",
    text: "#f2ede2",
    ink: "#d8d3c6",
    muted: "rgb(242 237 226 / 62%)",
    line: "rgb(242 237 226 / 16%)",
    lineStrong: "rgb(242 237 226 / 34%)",
    field: "rgb(242 237 226 / 5%)",
    danger: "#f2a093",
    avatarTone: "#8a8272",
    bodyFont: "var(--font-body)",
    displayFont: "var(--font-display)",
  },

  // Content blocks the editor is allowed to change for this template.
  editableContent: ["intro", "envelope", "finalPhotograph"],
};

export default birthdayClassic;
