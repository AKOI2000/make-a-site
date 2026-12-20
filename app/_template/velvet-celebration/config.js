import sections from "./sections";
import { defaultBirthdayContent } from "@/app/lib/content";

export const cherryStarterMemories = [
  {
    id: "ch-mem-1",
    imagelink: "/templates/velvet-celebration/memory-1.jpg",
    imageAlt:
      "Vintage piped cream buttercream birthday cake topped with cherries and hot-pink candles",
    caption: "A favourite memory",
  },
  {
    id: "ch-mem-2",
    imagelink: "/templates/velvet-celebration/memory-2.jpg",
    imageAlt:
      "Two crystal rosé champagne coupes with bright cherries and hot-pink silk ribbon",
    caption: "A moment worth keeping",
  },
  {
    id: "ch-mem-3",
    imagelink: "/templates/velvet-celebration/memory-3.jpg",
    imageAlt:
      "Silver 35mm film camera with cherries on a chrome dish and pink satin ribbon",
    caption: "One for the memory book",
  },
];

export const cherryStarterWishes = [
  {
    id: "ch-wish-1",
    url: "/templates/velvet-celebration/memory-2.jpg",
    name: "Tomiwa",
    message:
      "Every room gets lighter the minute you walk into it. Wishing you a year full of slow mornings, loud laughter, good dinners, and the exact joy you give away so easily.",
  },
  {
    id: "ch-wish-2",
    url: "/templates/velvet-celebration/memory-1.jpg",
    name: "Chidinma",
    message:
      "Still laughing about that night we stayed up way past closing time eating cake in the kitchen. Here is to ten more years of memories just like that.",
  },
  {
    id: "ch-wish-3",
    url: "/templates/velvet-celebration/memory-3.jpg",
    name: "David",
    message:
      "Proud of everything you built this year. Take today completely off and let everyone spoil you properly.",
  },
  {
    id: "ch-wish-4",
    url: "/templates/velvet-celebration/memory-1.jpg",
    name: "Zainab",
    message:
      "From chaotic voice notes to Sunday plans that turn into core memories, you make ordinary days feel like an occasion. Happy birthday to one of my favourite people.",
  },
];

const velvetCelebration = {
  id: "velvet-celebration",
  name: "Cherry",
  occasion: "BIRTHDAY",
  version: 2,
  description:
    "Blush-on-pink kinetic stacked typography hero with calligraphic script, color-block lookbook, torn-edge love notes, and 50/50 split finale.",

  suggestTitle: (name) => `${name} — Cherry Edition`,

  previewImage: "/templates/velvet-celebration/preview.jpg",
  previewImageWidth: 1200,
  previewImageHeight: 630,

  defaultSections: sections,
  defaultContent: {
    ...defaultBirthdayContent,
    memories: cherryStarterMemories,
    wishes: cherryStarterWishes,
    finalPhotograph: {
      ...defaultBirthdayContent.finalPhotograph,
      image: "/templates/velvet-celebration/final.jpg",
    },
  },

  guestbookTheme: {
    background: "#fdf9f6",
    surface: "#ffffff",
    text: "#2a0818",
    ink: "#471c30",
    muted: "rgb(42 8 24 / 58%)",
    line: "rgb(42 8 24 / 15%)",
    lineStrong: "#eb0e78",
    field: "#ffffff",
    danger: "#c81e56",
    avatarTone: "#eb0e78",
    bodyFont: "var(--font-dm-sans)",
    displayFont: "var(--font-syne)",
  },

  editableContent: ["intro", "envelope", "finalPhotograph"],
};

export default velvetCelebration;
