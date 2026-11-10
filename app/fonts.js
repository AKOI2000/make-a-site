import localfont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";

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
