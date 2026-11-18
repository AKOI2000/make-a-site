import Link from "next/link";
import "./privacy.scss";

export const metadata = {
  title: "Privacy Policy | Make-A-Site",
  description:
    "How Make-A-Site handles account data, photos, guestbook content, and website information.",
  alternates: {
    canonical: "/privacy",
  },
};

const privacySections = [
  {
    title: "The short version",
    body:
      "Make-A-Site is built to help you create personal gift websites with photos, messages, and memories. We use the information you provide to run your website, manage your account, and keep the service secure. We do not sell your personal data, we do not use it for advertising, and we do not use it to train AI systems.",
  },
  {
    title: "Who we are",
    body:
      "Make-A-Site is the service operated by the team behind the app. In this policy, 'we', 'our', and 'us' refer to the Make-A-Site operator. When you use the site, 'you' means the person creating or managing a website.",
  },
  {
    title: "What data we collect",
    body:
      "We collect the information needed to run the service, including account information such as your name and email address, website content you upload or create, such as photos, captions, messages, and guestbook entries, and technical information needed to keep the service secure and reliable. We also keep standard operational logs used for security, debugging, and service reliability.",
  },
  {
    title: "How we use your data",
    body:
      "We use your data to create and manage your website, display the content you upload, authenticate your account, protect access to your site, and maintain the reliability and security of the platform. We do not use your personal data for advertising or behavioural tracking.",
  },
  {
    title: "Photos, content, and guestbook entries",
    body:
      "Photos and text you upload are stored so they can appear on the website you created. Guestbook messages are stored so they can be shown on the site and managed by the site owner. If you remove a photo, message, or section, we stop using it for that purpose and remove it where appropriate.",
  },
  {
    title: "Authentication and account management",
    body:
      "If you sign in with a supported login provider such as Google, we may receive the minimum account information required to authenticate you and manage access to your website. We use that information only to run your account, protect access, and provide the features you requested.",
  },
  {
    title: "Third-party services",
    body:
      "We use trusted third-party providers for hosting, storage, databases, and authentication. These providers may process data on our behalf and may retain standard technical logs for security and operational reasons. We use them only to support the Make-A-Site service. We do not sell your personal information or use it for ad targeting.",
  },
  {
    title: "Cookies and analytics",
    body:
      "Make-A-Site does not use advertising cookies or analytics tracking for behavioural profiling. We may use small technical cookies or session data required for sign-in and basic service functionality, but we do not use those to track or profile you for marketing.",
  },
  {
    title: "Security",
    body:
      "We take reasonable steps to protect your data, including access controls, secure infrastructure, and operational safeguards. No service can guarantee absolute security, but we work to keep your content and account information protected.",
  },
  {
    title: "Your choices",
    body:
      "You can update or remove website content, disconnect account access, or delete information associated with your site when supported by the product. If you want to discuss data removal or have questions about your account, please contact us using the details below.",
  },
  {
    title: "Children's privacy",
    body:
      "Make-A-Site is not intended for children under 13, and we do not knowingly collect personal information from children under that age.",
  },
  {
    title: "Changes to this policy",
    body:
      "We may update this Privacy Policy from time to time. If we make a material change, we will update the date above and, where appropriate, notify you in the app or by email.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <div className="privacy-shell">
        <Link href="/" className="privacy-back">
          ← Go back to Make-A-Site
        </Link>
        
        <h1>Privacy Policy</h1>

        <div className="privacy-content">
          {privacySections.map((section) => (
            <section key={section.title} className="privacy-section">
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </div>

        <section className="privacy-section privacy-section--contact">
          <h2>Contact</h2>
          <p>
            If you have any questions about this policy or how your data is handled,
            contact us at <a href="mailto:alausayinka@gmail.com">alausayinka@gmail.com</a>.
          </p>
        </section>
      </div>
    </main>
  );
}
