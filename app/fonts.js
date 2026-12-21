import localfont from "next/font/local";
import {
  Anton,
  Big_Shoulders,
  DM_Sans,
  Imperial_Script,
  Plus_Jakarta_Sans,
  Space_Grotesk,
  Space_Mono,
  Syne,
} from "next/font/google";

export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const britney = localfont({
  src: "../fonts/Britney-Variable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-display",
});

export const author = localfont({
  src: "../fonts/Author-Variable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-body",
});

export const kripa = localfont({
  src: "../fonts/Kripa-Variable.woff2",
  display: "swap",
  weight: "200 900",
  variable: "--font-kripa",
});

export const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-anton",
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});

export const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-mono",
});

export const syne = Syne({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-syne",
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-dm-sans",
});

export const imperialScript = Imperial_Script({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-imperial-script",
});

export const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-big-shoulders",
});

// Minimal fonts shared by template loading and 404 screens.
export const templateChromeFontVariables = [
  anton.variable,
  spaceMono.variable,
].join(" ");

// Per-template font variable bundles so each gift website downloads only
// its own 2–4 font families instead of all 10.
const TEMPLATE_FONT_VARIABLES = {
  "birthday-classic": [britney.variable, author.variable].join(" "),
  "sunlit-linen": [
    kripa.variable,
    imperialScript.variable,
    bigShoulders.variable,
  ].join(" "),
  "birthday-issue": [
    anton.variable,
    spaceGrotesk.variable,
    spaceMono.variable,
  ].join(" "),
  "velvet-celebration": [
    syne.variable,
    dmSans.variable,
    imperialScript.variable,
    anton.variable,
  ].join(" "),
};

export function getTemplateFontVariables(templateId) {
  return (
    TEMPLATE_FONT_VARIABLES[templateId] ??
    TEMPLATE_FONT_VARIABLES["birthday-classic"]
  );
}
