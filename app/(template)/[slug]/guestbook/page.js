import { notFound } from "next/navigation";
import Link from "next/link";

import { getPublishedWebsiteBySlug } from "@/lib/data/websites";
import "./guestbook.scss";
import GuestbookForm from "./sections/GuestbookForm/GuestBookForm";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const website = await getPublishedWebsiteBySlug(slug);

  if (!website || website.templateId !== "birthday-classic") {
    return {
      title: "Guestbook",
      description: "Leave a message for a special birthday celebration.",
    };
  }

  const title = `${website.title || "Birthday"} Guestbook`;
  const description = `Leave a heartfelt message for ${website.title || "this special birthday"}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/${encodeURIComponent(slug)}/guestbook`,
    },
    openGraph: {
      title,
      description,
      url: `/${encodeURIComponent(slug)}/guestbook`,
      siteName: "Make-A-Site",
      type: "website",
      images: [
        {
          url: "/birthday-classic-preview.png",
          width: 1200,
          height: 630,
          alt: `${title} preview image`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/birthday-classic-preview.png"],
    },
  };
}

export default async function GuestbookPage({ params }) {
  const { slug } = await params;

  const website = await getPublishedWebsiteBySlug(slug);

  if (!website || website.templateId !== "birthday-classic") {
    notFound();
  }

  const wishCount = website.guestbook?.wishCount ?? 0;
  const isFull = wishCount >= 20;

  return (
    <main className="public-guestbook">
      <header className="public-guestbook__header">
        <p className="public-guestbook__eyebrow">
          A LITTLE SOMETHING SPECIAL
        </p>

        <h1>Birthday Guestbook</h1>

        <p>
          Leave a heartfelt message and help make this birthday even more
          memorable.
        </p>
      </header>

      {isFull ? (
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
        <Link href={`/${encodeURIComponent(slug)}`}>
          Return to the birthday website
        </Link>
      </footer>
    </main>
  );
}
