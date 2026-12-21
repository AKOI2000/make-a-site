import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import Header from "../sections/Header/Header";
import Footer from "../sections/Footer/Footer";
import { templates } from "@/lib/templates/registry";
import { SITE_NAME, SITE_URL, buildShareMetadata } from "@/lib/site";
import "./templates.scss";

const TITLE = "Birthday Website Templates — Live Demos";
const DESCRIPTION =
  "Browse 4 handcrafted birthday website templates on Make-A-Site: Birthday Classic, Sunlit Linen, Volt, and Cherry. Preview live interactive demos and create a thoughtful online birthday gift in minutes.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/templates" },
  ...buildShareMetadata({
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    path: "/templates",
  }),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: TITLE,
  description: DESCRIPTION,
  url: `${SITE_URL}/templates`,
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: templates.length,
    itemListElement: templates.map((template, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: template.name,
      description: template.description,
      url: `${SITE_URL}/demo/${template.id}`,
      image: template.previewImage
        ? `${SITE_URL}${template.previewImage}`
        : undefined,
    })),
  },
};

export default function TemplatesShowcasePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header variant="subpage" tone="plum" activePath="/templates" />

      <main className="templates-page">
        <div className="templates-page__inner">
          <header className="templates-page__head">
            <h1 className="templates-page__title">
              Four distinct birthday website templates.
            </h1>
            <p className="templates-page__lead">
              Every template includes a full-bleed cover, an opening note, a
              photo gallery, a collaborative friends guestbook with photos, a
              personal letter, and a closing portrait. Switch designs at any
              time without losing a single photo or wish.
            </p>
          </header>

          <section
            className="templates-page__grid"
            aria-label="Birthday website templates"
          >
            {templates.map((template) => (
              <article key={template.id} className="template-showcase-card">
                <Link
                  href={`/demo/${template.id}`}
                  className="template-showcase-card__media"
                  aria-label={`Open live demo of ${template.name}`}
                >
                  <Image
                    src={template.previewImage}
                    alt={`${template.name} birthday website template preview`}
                    width={template.previewImageWidth ?? 1200}
                    height={template.previewImageHeight ?? 630}
                    sizes="(max-width: 880px) 100vw, 50vw"
                    className="template-showcase-card__img"
                  />
                </Link>

                <div className="template-showcase-card__body">
                  <div className="template-showcase-card__meta">
                    <h2 className="template-showcase-card__name">
                      {template.name}
                    </h2>
                    <span className="template-showcase-card__badge">
                      Birthday
                    </span>
                  </div>

                  <p className="template-showcase-card__desc">
                    {template.description}
                  </p>

                  <div className="template-showcase-card__actions">
                    <Link
                      href={`/demo/${template.id}`}
                      className="template-showcase-card__demo"
                    >
                      <span>View live demo</span>
                      <FiArrowUpRight aria-hidden="true" />
                    </Link>
                    <Link
                      href="/signin"
                      className="template-showcase-card__use"
                    >
                      Use template
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
