import Header from "./sections/Header/Header";
import Hero from "./sections/Hero/Hero";
import Intro from "./sections/Intro/Intro";
import HowItWorks from "./sections/HowItWorks/HowItWorks";
import Closing from "./sections/Closing/Closing";
import Footer from "./sections/Footer/Footer";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  buildShareMetadata,
} from "@/lib/site";
import "./landing.scss";

const TITLE = "Create a Personal Birthday Gift Website";
const DESCRIPTION =
  "Create a beautiful, personalised gift website for someone special. Share photos, heartfelt messages and memories through a gift made with love.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  // No image here: the share image comes from ./opengraph-image.png.
  // Setting images on the page would override that file.
  ...buildShareMetadata({
    title: `${SITE_NAME} | ${TITLE}`,
    description: DESCRIPTION,
    path: "/",
    image: null,
  }),
};

// Structured data so search engines understand what the site is.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Any",
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main className="landing">
        <Hero />
        <Intro />
        <HowItWorks />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
