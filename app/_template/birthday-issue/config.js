import sections from "./sections";
import { defaultBirthdayContent } from "@/app/lib/content";

export const voltStarterMemories = [
  {
    id: "volt-mem-1",
    imagelink: "/templates/birthday-issue/memory-1.jpg",
    imageAlt:
      "Flash-lit glossy dark chocolate birthday cake with a chartreuse candle on steel",
    caption: "A favourite memory",
  },
  {
    id: "volt-mem-2",
    imagelink: "/templates/birthday-issue/memory-2.jpg",
    imageAlt:
      "Friends clinking chilled coupe glasses with lime twists over a dark table",
    caption: "A moment worth keeping",
  },
  {
    id: "volt-mem-3",
    imagelink: "/templates/birthday-issue/memory-3.jpg",
    imageAlt:
      "Silver metallic disco ball on raw concrete with warm chartreuse reflections",
    caption: "One for the memory book",
  },
  {
    id: "volt-mem-4",
    imagelink: "/templates/birthday-issue/memory-2.jpg",
    imageAlt: "Late-night champagne toast under crisp direct 35mm flash",
    caption: "More loud moments",
  },
];

export const voltStarterWishes = [
  {
    id: "volt-wish-1",
    url: "/templates/birthday-issue/memory-2.jpg",
    name: "Tomiwa",
    message:
      "Every room gets lighter the minute you walk into it. Wishing you a year full of slow mornings, loud laughter, good dinners, and the exact kind of joy you give away so easily.",
  },
  {
    id: "volt-wish-2",
    url: "/templates/birthday-issue/memory-1.jpg",
    name: "Chidinma",
    message:
      "Still laughing about that evening we missed the last ride and talked until midnight. Here is to ten more years of chaotic good memories just like that.",
  },
  {
    id: "volt-wish-3",
    url: "/templates/birthday-issue/memory-3.jpg",
    name: "David",
    message:
      "Proud of everything you built this year. Turn your phone on silent today and let everyone celebrate you properly.",
  },
  {
    id: "volt-wish-4",
    url: "/templates/birthday-issue/memory-1.jpg",
    name: "Zainab",
    message:
      "From late-night voice notes to dinners that run way past closing time, you make ordinary days feel like an event. Happy birthday to one of the realest people I know.",
  },
];

const birthdayIssue = {
  id: "birthday-issue",
  name: "Volt",
  occasion: "BIRTHDAY",
  version: 2,
  description:
    "Acid-chartreuse & matte-black sequin neon hero, opposing-track memory wall, full-bleed snap wishes ledger, and 35mm shutter finale.",

  suggestTitle: (name) => `${name} — Volt Edition`,

  previewImage: "/templates/birthday-issue/preview.jpg",
  previewImageWidth: 1200,
  previewImageHeight: 630,

  defaultSections: sections,
  defaultContent: {
    ...defaultBirthdayContent,
    memories: voltStarterMemories,
    wishes: voltStarterWishes,
    finalPhotograph: {
      ...defaultBirthdayContent.finalPhotograph,
      image: "/templates/birthday-issue/final.jpg",
    },
  },

  guestbookTheme: {
    background: "#111111",
    surface: "#1a1a18",
    text: "#f5f5f0",
    ink: "#d9d9d2",
    muted: "rgb(245 245 240 / 58%)",
    line: "rgb(245 245 240 / 16%)",
    lineStrong: "#c8ee19",
    field: "#1a1a18",
    danger: "#ff6b6b",
    avatarTone: "#c8ee19",
    bodyFont: "var(--font-space-grotesk)",
    displayFont: "var(--font-anton)",
  },

  editableContent: ["intro", "envelope", "finalPhotograph"],
};

export default birthdayIssue;
