import { MAX_WISHES } from "../guestbook-shared";

// Shown instead of the form when the guestbook is not taking wishes.
export default function GuestbookNotice({ kind, recipientName }) {
  const owner = recipientName ? `${recipientName}'s guestbook` : "This guestbook";

  return (
    <section className="guestbook-notice" aria-live="polite">
      <h1 className="guestbook-notice__title">
        {kind === "closed" ? `${owner} is closed` : `${owner} is full`}
      </h1>
      <p className="guestbook-notice__text">
        {kind === "closed"
          ? "It isn't taking new wishes right now. Thank you for wanting to write one."
          : `It has all ${MAX_WISHES} wishes it can hold. Thank you for wanting to write one.`}
      </p>
    </section>
  );
}
