import sections from "./sections";
import { defaultBirthdayContent } from "@/app/lib/content";

export const sunlitStarterMemories = [
  {
    id: "sl-mem-1",
    imagelink: "/templates/sunlit-linen/memory-1.jpg",
    imageAlt: "Friends clinking glasses over a sunlit linen garden table",
    caption: "A favourite memory",
  },
  {
    id: "sl-mem-2",
    imagelink: "/templates/sunlit-linen/memory-2.jpg",
    imageAlt: "Golden-hour garden table with birthday cake and olive branches",
    caption: "A moment worth keeping",
  },
  {
    id: "sl-mem-3",
    imagelink: "/templates/sunlit-linen/memory-3.jpg",
    imageAlt: "Vintage 35mm film camera with figs and eucalyptus on travertine",
    caption: "One for the memory book",
  },
  {
    id: "sl-mem-4",
    imagelink: "/templates/sunlit-linen/final.jpg",
    imageAlt: "Glowing golden sparkler framed by eucalyptus foliage at dusk",
    caption: "More lovely moments",
  },
];

export const sunlitStarterWishes = [
  {
    id: "sl-wish-1",
    url: "/templates/sunlit-linen/memory-1.jpg",
    name: "Tomiwa",
    message:
      "Every room gets lighter the minute you walk into it. Wishing you a year full of slow mornings, good dinners, and the kind of joy you give away so easily.",
  },
  {
    id: "sl-wish-2",
    url: "/templates/sunlit-linen/memory-2.jpg",
    name: "Chidinma",
    message:
      "Still laughing about that evening we missed the last ride and talked for hours over warm pastries. Here is to ten more years of memories just like that.",
  },
  {
    id: "sl-wish-3",
    url: "/templates/sunlit-linen/memory-3.jpg",
    name: "David",
    message:
      "Proud of everything you built this year. Take today completely off and let everyone celebrate you properly.",
  },
  {
    id: "sl-wish-4",
    url: "/templates/sunlit-linen/final.jpg",
    name: "Zainab",
    message:
      "From late-night voice notes to Sunday lunches that run past sunset, you make ordinary days feel like a celebration. Happy birthday to one of the rarest people I know.",
  },
];

const sunlitLinen = {
  id: "sunlit-linen",
  name: "Sunlit Linen",
  occasion: "BIRTHDAY",
  version: 1,
  description:
    "Botanical neon hero, putty-beige editorial layout, horizontal memory film, eucalyptus-night guestbook, and split-word finale.",

  suggestTitle: (name) => `${name}'s Birthday Keepsake`,

  previewImage: "/templates/sunlit-linen/preview.jpg",
  previewImageWidth: 1200,
  previewImageHeight: 630,

  defaultSections: sections,
  defaultContent: {
    ...defaultBirthdayContent,
    memories: sunlitStarterMemories,
    wishes: sunlitStarterWishes,
    finalPhotograph: {
      ...defaultBirthdayContent.finalPhotograph,
      image: "/templates/sunlit-linen/final.jpg",
    },
  },

  guestbookTheme: {
    background: "#eae9e1",
    surface: "#f6f5f0",
    text: "#111111",
    ink: "#3a3935",
    muted: "rgb(17 17 17 / 58%)",
    line: "rgb(17 17 17 / 14%)",
    lineStrong: "rgb(17 17 17 / 36%)",
    field: "#f6f5f0",
    danger: "#9e3325",
    avatarTone: "#0d1511",
    bodyFont: "var(--font-kripa)",
    displayFont: "var(--font-imperial-script)",
  },

  editableContent: ["intro", "envelope", "finalPhotograph"],
};

export default sunlitLinen;
