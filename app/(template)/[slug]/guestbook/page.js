import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { getTemplateFontVariables } from "@/app/fonts";
import { getPublishedWebsiteBySlug } from "@/lib/data/websites";
import { VISITOR_COOKIE, isValidVisitorId } from "@/lib/guestbook-visitor";
import { prisma } from "@/lib/prisma";
import { getTemplateById } from "@/lib/templates/registry";
import { buildShareMetadata, getTemplateShareImage } from "@/lib/site";
import "./guestbook.scss";
import GuestbookForm from "./sections/GuestbookForm/GuestBookForm";
import GuestbookNotice from "./sections/GuestbookNotice";
import SentWish from "./sections/SentWish";
import {
  MAX_WISHES,
  getGuestbookThemeStyle,
  getRecipientName,
} from "./guestbook-shared";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const website = await getPublishedWebsiteBySlug(slug);

  if (!website) {
    return {
      title: "Write a birthday wish",
      description: "Leave a birthday wish.",
      robots: { index: false, follow: false },
    };
  }

  const name = getRecipientName(website);
  const title = name ? `Write a birthday wish for ${name}` : "Write a birthday wish";
  const description = name
    ? `Your wish will appear on ${name}'s birthday website.`
    : "Your wish will appear on the birthday website.";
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

/**
 * The wish this browser already sent in the current round, if any. Guests
 * get one wish per round, so a returning guest sees theirs instead of a form
 * that would refuse them. The visitor ID stays on the server.
 */
async function getReturningWish(website) {
  const guestbook = website.guestbook;
  if (!guestbook?.id) return null;

  const visitorId = (await cookies()).get(VISITOR_COOKIE)?.value;
  if (!isValidVisitorId(visitorId)) return null;

  const wish = await prisma.giftWish.findFirst({
    where: {
      guestbookId: guestbook.id,
      roundNumber: guestbook.roundNumber,
      visitorId,
    },
    select: { id: true, guestName: true, message: true, photoKey: true },
  });

  if (!wish) return null;

  return {
    name: wish.guestName,
    message: wish.message,
    photoUrl: wish.photoKey
      ? `/api/public/websites/${encodeURIComponent(website.slug)}/guestbook/photos/${encodeURIComponent(wish.id)}`
      : null,
  };
}

export default async function GuestbookPage({ params }) {
  const { slug } = await params;

  const website = await getPublishedWebsiteBySlug(slug);

  if (!website) {
    notFound();
  }

  const recipientName = getRecipientName(website);
  const templateFonts = getTemplateFontVariables(website.templateId);
  const themeStyle = getGuestbookThemeStyle(getTemplateById(website.templateId));
  const wishCount = website.guestbook?.wishCount ?? 0;
  // Websites without a guestbook record get one, open, on first submission.
  const isClosed =
    Boolean(website.guestbook) && website.guestbook.status !== "OPEN";
  const isFull = wishCount >= MAX_WISHES;
  const returningWish = await getReturningWish(website);
  // First names already on the site, so guests see who has written.
  const writerNames = (website.guestbook?.wishes ?? [])
    .filter((wish) => wish.roundNumber === website.guestbook.roundNumber)
    .map((wish) => wish.guestName);

  return (
    <main className={`public-guestbook ${templateFonts}`} style={themeStyle}>
      {returningWish ? (
        <SentWish
          slug={slug}
          recipientName={recipientName}
          wish={returningWish}
          returning
          canEdit={!isClosed}
        />
      ) : isClosed || isFull ? (
        <GuestbookNotice
          kind={isClosed ? "closed" : "full"}
          recipientName={recipientName}
        />
      ) : (
        <GuestbookForm
          slug={slug}
          recipientName={recipientName}
          initialWishCount={wishCount}
          writerNames={writerNames}
        />
      )}
    </main>
  );
}
