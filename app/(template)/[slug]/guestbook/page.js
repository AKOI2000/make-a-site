import { notFound } from "next/navigation";
import Link from "next/link";

import { getPublishedWebsiteBySlug } from "@/lib/data/websites";
import { getTemplateById } from "@/lib/templates/registry";
import { buildShareMetadata, getTemplateShareImage } from "@/lib/site";
import "./guestbook.scss";
import GuestbookForm from "./sections/GuestbookForm/GuestBookForm";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const website = await getPublishedWebsiteBySlug(slug);

  if (!website) {
    return {
      title: "Guestbook",
      description: "Leave a message for a special celebration.",
      robots: { index: false, follow: false },
    };
  }

  const title = `${website.title || "Website"} Guestbook`;
  const description = `Leave a heartfelt message for ${website.title || "this special celebration"}.`;
  const path = `/${encodeURIComponent(slug)}/guestbook`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    // Personal content: keep out of search results (previews still work).
    robots: {
      index: false,
      follow: false,
    },
    ...buildShareMetadata({
      title,
      description,
      path,
      image: getTemplateShareImage(
        getTemplateById(website.templateId),
        `${title} preview image`,
      ),
    }),
  };
}

export default async function GuestbookPage({ params }) {
  const { slug } = await params;

  const website = await getPublishedWebsiteBySlug(slug);

  if (!website) {
    notFound();
  }

  const wishCount = website.guestbook?.wishCount ?? 0;
  const isFull = wishCount >= 20;
  // Websites without a guestbook record get one, open, on first submission.
  const isClosed =
    Boolean(website.guestbook) && website.guestbook.status !== "OPEN";

  return (
    <main className="public-guestbook">
      <header className="public-guestbook__header">
        <p className="public-guestbook__eyebrow">A LITTLE SOMETHING SPECIAL</p>

        <h1>Guestbook</h1>

        <p>Leave a heartfelt message and help make this celebration memorable.</p>
      </header>

      {isClosed ? (
        <section className="public-guestbook__notice">
          <h2>The guestbook is closed</h2>
          <p>
            This guestbook isn&apos;t accepting new wishes right now. Thank
            you for wanting to share a message.
          </p>
        </section>
      ) : isFull ? (
        <section className="public-guestbook__notice">
          <h2>The guestbook is full</h2>
          <p>
            This round has received all 20 wishes. Thank you for wanting
            to share a message.
          </p>
        </section>
      ) : (
        <GuestbookForm slug={slug} initialWishCount={wishCount} />
      )}

      <footer className="public-guestbook__footer">
        <Link href={`/${encodeURIComponent(slug)}`} target="_blank">
          Return to the website
        </Link>
      </footer>
    </main>
  );
}
