import Header from "../sections/Header/Header";
import Footer from "../sections/Footer/Footer";
import PrivacyContent from "./PrivacyContent";
import { SITE_NAME, buildShareMetadata } from "@/lib/site";
import "./privacy.scss";

const TITLE = "Privacy Policy";
const DESCRIPTION =
  "How Make-A-Site handles account data, photos, guestbook content, and website information.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/privacy",
  },
  ...buildShareMetadata({
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    path: "/privacy",
  }),
};

export default function PrivacyPage() {
  return (
    <>
      <Header variant="subpage" tone="plum" activePath="/privacy" />

      <main className="privacy-page">
        <div className="privacy-page__inner">
          <header className="privacy-hero">
            <div className="privacy-hero__content">
              <h1 className="privacy-hero__title">Privacy Policy</h1>
              <p className="privacy-hero__subtitle">
                How We Collect, Use, and Protect Your Information
              </p>
              <span className="privacy-hero__date">
                Last updated December 2026
              </span>
            </div>
          </header>

          <PrivacyContent />
        </div>
      </main>

      <Footer />
    </>
  );
}
