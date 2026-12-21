import Header from "../sections/Header/Header";
import Faq from "../sections/Faq/Faq";
import { FAQ_ITEMS } from "../sections/Faq/faq-data";
import Footer from "../sections/Footer/Footer";
import { SITE_NAME, SITE_URL, buildShareMetadata } from "@/lib/site";

const TITLE = "Frequently Asked Questions";
const DESCRIPTION =
  "Answers to common questions about Make-A-Site: creating a personalised birthday gift website, collaborative friends guestbook, privacy, pricing, and switching templates.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/faq" },
  ...buildShareMetadata({
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    path: "/faq",
  }),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  url: `${SITE_URL}/faq`,
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header variant="subpage" tone="plum" activePath="/faq" />
      <main>
        <Faq />
      </main>
      <Footer tone="plum" />
    </>
  );
}
