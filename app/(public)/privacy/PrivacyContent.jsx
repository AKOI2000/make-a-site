"use client";

import { useEffect, useState } from "react";
import {
  FiArrowUpRight,
  FiCheckCircle,
  FiCloud,
  FiDatabase,
  FiHeart,
  FiImage,
  FiInfo,
  FiKey,
  FiLock,
  FiMail,
  FiRefreshCw,
  FiShield,
  FiSliders,
  FiUsers,
} from "react-icons/fi";

const PRIVACY_SECTIONS = [
  {
    id: "short-version",
    tocLabel: "Introduction",
    icon: FiInfo,
    title: "The short version",
    intro: [
      "Make-A-Site is built to help you create personal gift websites with photos, messages, and memories. We use the information you provide to run your website, manage your account, and keep the service secure.",
      "We do not sell your personal data, we do not use it for advertising, and we do not use it to train AI systems.",
    ],
  },
  {
    id: "who-we-are",
    tocLabel: "Who we are",
    icon: FiUsers,
    title: "Who we are",
    intro: [
      "Make-A-Site is the service operated by the team behind the app. In this policy, 'we', 'our', and 'us' refer to the Make-A-Site operator. When you use the site, 'you' means the person creating or managing a website.",
    ],
  },
  {
    id: "what-data-we-collect",
    tocLabel: "Data collection",
    icon: FiDatabase,
    title: "What data we collect",
    intro: [
      "We collect only the information needed to run Make-A-Site, display your gift website, and keep your account secure:",
    ],
    groups: [
      {
        heading: "1. Information You Provide Directly",
        items: [
          {
            label: "Account Information",
            text: "Details such as your name and email address when you sign in to create or manage a website.",
          },
          {
            label: "Website & Guestbook Content",
            text: "Photos, captions, personal messages, and guestbook wishes uploaded or written by you and your invited guests.",
          },
        ],
      },
      {
        heading: "2. Automatically Collected Technical Information",
        items: [
          {
            label: "Operational & Security Logs",
            text: "Standard technical information and server logs needed for security, abuse prevention, debugging, and service reliability.",
          },
        ],
      },
    ],
  },
  {
    id: "how-we-use-your-data",
    tocLabel: "Use of data",
    icon: FiSliders,
    title: "How we use your data",
    intro: [
      "We use your information strictly to run the service you asked for:",
    ],
    bullets: [
      {
        label: "Create & Display Your Website",
        text: "Build, host, and render your birthday website along with the photos, letters, and wishes you upload.",
      },
      {
        label: "Account Access & Security",
        text: "Authenticate your account, protect access to private drafts, and keep the platform reliable and secure.",
      },
      {
        label: "No Advertising or Profiling",
        text: "We do not use your personal data for advertising, behavioural tracking, or AI model training.",
      },
    ],
  },
  {
    id: "photos-and-guestbook",
    tocLabel: "Photos & guestbook",
    icon: FiImage,
    title: "Photos, content, and guestbook entries",
    intro: [
      "Photos and text you upload are stored so they can appear on the website you created. Guestbook messages and photos are stored so they can be shown on the site and managed by the site owner.",
      "If you remove a photo, message, or section, we stop using it for that purpose and remove it where appropriate.",
    ],
  },
  {
    id: "authentication",
    tocLabel: "Authentication",
    icon: FiKey,
    title: "Authentication and account management",
    intro: [
      "If you sign in with a supported login provider such as Google, we may receive the minimum account information required to authenticate you and manage access to your website. We use that information only to run your account, protect access, and provide the features you requested.",
    ],
  },
  {
    id: "third-party-services",
    tocLabel: "Third-party services",
    icon: FiCloud,
    title: "Third-party services",
    intro: [
      "We use trusted third-party providers for hosting, storage, databases, and authentication. These providers may process data on our behalf and may retain standard technical logs for security and operational reasons.",
      "We use them only to support the Make-A-Site service. We do not sell your personal information or use it for ad targeting.",
    ],
  },
  {
    id: "cookies-and-analytics",
    tocLabel: "Cookies & analytics",
    icon: FiShield,
    title: "Cookies and analytics",
    intro: [
      "Make-A-Site does not use advertising cookies or analytics tracking for behavioural profiling. We may use small technical cookies or session data required for sign-in and basic service functionality, but we do not use those to track or profile you for marketing.",
    ],
  },
  {
    id: "security",
    tocLabel: "Security measures",
    icon: FiLock,
    title: "Security",
    intro: [
      "We take reasonable steps to protect your data, including access controls, secure infrastructure, and operational safeguards. No service can guarantee absolute security, but we work to keep your content and account information protected.",
    ],
  },
  {
    id: "your-choices",
    tocLabel: "Your choices",
    icon: FiCheckCircle,
    title: "Your choices",
    intro: [
      "You can update or remove website content, disconnect account access, or delete information associated with your site when supported by the product. If you want to discuss data removal or have questions about your account, please contact us using the details below.",
    ],
  },
  {
    id: "childrens-privacy",
    tocLabel: "Children's privacy",
    icon: FiHeart,
    title: "Children's privacy",
    intro: [
      "Make-A-Site is not intended for children under 13, and we do not knowingly collect personal information from children under that age.",
    ],
  },
  {
    id: "changes",
    tocLabel: "Policy updates",
    icon: FiRefreshCw,
    title: "Changes to this policy",
    intro: [
      "We may update this Privacy Policy from time to time. If we make a material change, we will update the date above and, where appropriate, notify you in the app or by email.",
    ],
  },
];

const TOC_ITEMS = [
  ...PRIVACY_SECTIONS.map(({ id, tocLabel, icon }) => ({
    id,
    label: tocLabel,
    icon,
  })),
  { id: "contact", label: "Contact information", icon: FiMail },
];

export default function PrivacyContent() {
  const [activeId, setActiveId] = useState(TOC_ITEMS[0].id);

  useEffect(() => {
    const ids = TOC_ITEMS.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="privacy-layout">
      <aside className="privacy-toc" aria-label="Table of contents">
        <span className="privacy-toc__heading">Table of contents</span>
        <nav>
          <ul className="privacy-toc__list">
            {TOC_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;

              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="privacy-toc__item"
                    data-active={isActive}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setActiveId(item.id)}
                  >
                    <Icon className="privacy-toc__icon" aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <article className="privacy-doc">
        {PRIVACY_SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="privacy-section"
          >
            <h2>{section.title}</h2>

            {section.intro?.map((paragraph, index) => (
              <p key={index} className="privacy-section__p">
                {paragraph}
              </p>
            ))}

            {section.groups && (
              <div className="privacy-groups">
                {section.groups.map((group) => (
                  <div key={group.heading} className="privacy-group">
                    <h3>{group.heading}</h3>
                    <ul className="privacy-bullets">
                      {group.items.map((item) => (
                        <li key={item.label}>
                          <strong>{item.label}:</strong> {item.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {section.bullets && (
              <ul className="privacy-bullets">
                {section.bullets.map((item) => (
                  <li key={item.label}>
                    <strong>{item.label}:</strong> {item.text}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section id="contact" className="privacy-section privacy-section--contact">
          <h2>Contact information</h2>
          <p className="privacy-section__p">
            If you have any questions about this policy, how your data is
            handled, or want help removing website data, reach out directly.
          </p>
          <a
            href="mailto:alausayinka@gmail.com"
            className="privacy-contact-pill"
          >
            <FiMail aria-hidden="true" />
            <span>alausayinka@gmail.com</span>
            <FiArrowUpRight aria-hidden="true" />
          </a>
        </section>
      </article>
    </div>
  );
}
