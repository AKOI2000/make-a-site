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

export const templateFontVariables = [
  britney.variable,
  author.variable,
  kripa.variable,
  anton.variable,
  spaceGrotesk.variable,
  spaceMono.variable,
  syne.variable,
  dmSans.variable,
  imperialScript.variable,
  bigShoulders.variable,
].join(" ");
