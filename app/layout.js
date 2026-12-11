import LenisProvider from "@/app/_context/LenisProvider";
import QueryProvider from "@/app/_providers/QueryProvider";
import "@/styles/globals.scss";
import { jakarta } from "@/app/fonts";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  buildShareMetadata,
} from "@/lib/site";

const DEFAULT_TITLE = `${SITE_NAME} | Personal Gift Websites`;

export const metadata = {
  // Relative image and page URLs in metadata resolve against this.
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Personalised gifts",
  keywords: [
    "personalised birthday website",
    "digital birthday gift",
    "birthday memories",
    "online birthday guestbook",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  title: {
    default: DEFAULT_TITLE,
    // Page titles get " | Make-A-Site" appended, so pages should not
    // include the site name themselves.
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  // Fallback share tags. The public pages use app/(public)/opengraph-image.png
  // and gift websites use their template's previewImage.
  ...buildShareMetadata({
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    path: "/",
  }),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        <LenisProvider>
          <QueryProvider>{children}</QueryProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
