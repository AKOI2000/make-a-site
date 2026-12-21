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
import { templates } from "@/lib/templates/registry";
import "./landing.scss";

const TITLE = "Create a Personal Birthday Gift Website";
const DESCRIPTION =
  "Make a thoughtful online birthday gift website in minutes. Choose from 4 handcrafted templates, add photos and a personal letter, collect wishes from friends in a collaborative guestbook, and share one private link.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "personalised birthday website",
    "thoughtful online birthday gift",
    "digital birthday gift",
    "long distance birthday gift idea",
    "group birthday card online",
    "birthday website templates",
    "online birthday guestbook",
    "last minute thoughtful birthday gift",
  ],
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

// Rich structured data for Google Search & AI discovery (GEO).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      sameAs: [
        "https://x.com/codeAlausa",
        "https://x.com/King_George_I",
      ],
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        `4 handcrafted birthday website templates (${templates.map((t) => t.name).join(", ")})`,
        "Collaborative friends birthday guestbook with photo uploads",
        "Interactive photo memories gallery and closing portrait",
        "Animated personal birthday letter",
        "Private draft preview until published, noindex by default",
        "Mobile-first experience designed for WhatsApp and text link sharing",
      ],
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "HowTo",
      name: "How to create a personalised birthday gift website",
      description:
        "Build a custom online birthday gift website with photos, a letter, and wishes from friends in three steps.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Choose a template and custom address",
          text: "Sign in, pick one of four birthday templates (Birthday Classic, Sunlit Linen, Volt, or Cherry), and claim a custom link.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Add photos, write your letter, and invite friends",
          text: "Upload favourite memories, write a personal note, and share the guestbook link so friends can add birthday wishes and photos.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Publish and send the link",
          text: "Preview your gift website live on phone and desktop, publish when ready, and send the link on their birthday.",
        },
      ],
    },
  ],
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
