"use client";

import { useState, useTransition } from "react";
import {
  setGuestbookStatus,
  startNewGuestbookRound,
} from "../guestbook-actions";

const MAX_WISHES = 20;

export default function GuestbookSettings({ websiteId, initialGuestbook }) {
  const [guestbook, setGuestbook] = useState(() => ({
    status: initialGuestbook?.status ?? "OPEN",
    wishCount: initialGuestbook?.wishCount ?? 0,
    roundNumber: initialGuestbook?.roundNumber ?? 1,
  }));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const isOpen = guestbook.status === "OPEN";
  const isFull = guestbook.wishCount >= MAX_WISHES;

  function run(action, successMessage) {
    setError("");
    setMessage("Saving...");

    startTransition(async () => {
      try {
        const result = await action();

        if (result?.error) {
          setError(result.error);
          setMessage("");
          return;
        }

        setGuestbook(result.guestbook);
        setMessage(successMessage);
      } catch {
        setError("Something went wrong. Please try again.");
        setMessage("");
      }
    });
  }

  function handleToggle() {
    const nextOpen = !isOpen;

    run(
      () => setGuestbookStatus(websiteId, nextOpen),
      nextOpen
        ? "The guestbook is open to visitors."
        : "The guestbook is closed. Existing wishes stay visible.",
    );
  }

  function handleNewRound() {
    const confirmed = window.confirm(
      `Start round ${guestbook.roundNumber + 1}? The ${guestbook.wishCount} ` +
        "wish(es) from this round will no longer appear on your site, and " +
        "visitors can leave new wishes. This cannot be undone.",
    );

    if (!confirmed) return;

    run(
      () => startNewGuestbookRound(websiteId),
      "A new round has started. The guestbook is open.",
    );
  }

  return (
    <div className="section-controls__content-editor">
      <h3 className="section-controls__title">Guestbook</h3>

      <p className="section-controls__description">
        Round {guestbook.roundNumber} · {guestbook.wishCount} of {MAX_WISHES}{" "}
        wishes received
        {isOpen && isFull ? " · this round is full" : ""}.
      </p>

      <div className="section-controls__item">
        <label className="section-controls__visibility">
          <input
            type="checkbox"
            checked={isOpen}
            disabled={isPending}
            onChange={handleToggle}
          />
          <span>Accept new wishes from visitors</span>
        </label>
      </div>

      <div className="section-controls__guestbook-round">
        <p className="section-controls__description">
          Starting a new round hides this round&apos;s wishes and lets
          visitors leave {MAX_WISHES} more.
        </p>

        <button
          type="button"
          className="section-controls__button"
          onClick={handleNewRound}
          disabled={isPending || guestbook.wishCount === 0}
        >
          Start a new round
        </button>
      </div>

      <p className="section-controls__notice" aria-live="polite">
        {error || message}
      </p>
    </div>
  );
}
