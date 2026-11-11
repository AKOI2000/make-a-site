import { Suspense } from "react";
import LenisProvider from "@/app/_context/LenisProvider";
import QueryProvider from "@/app/_providers/QueryProvider";
import "@/styles/globals.scss";
import { jakarta } from "@/app/fonts";

export const metadata = {
  metadataBase: new URL("https://make-a-site.app"),
  title: {
    default: "Make-A-Site | Personal Gift Websites",
    template: "%s | Make-A-Site",
  },
  description:
    "Create beautiful, heartfelt gift websites filled with photos, memories and messages for the people you love.",
  openGraph: {
    siteName: "Make-A-Site",
    type: "website",
    locale: "en_GB",
    images: [
      {
        url: "/birthday-classic-preview.png",
        width: 1200,
        height: 630,
        alt: "Make-A-Site preview image",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Make-A-Site | Personal Gift Websites",
    description:
      "Create beautiful, heartfelt gift websites filled with photos, memories and messages for the people you love.",
    images: ["/birthday-classic-preview.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        <Suspense fallback={children}>
          <LenisProvider>
            <QueryProvider>{children}</QueryProvider>
          </LenisProvider>
        </Suspense>
      </body>
    </html>
  );
}
