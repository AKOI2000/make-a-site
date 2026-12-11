"use client";

import { useState } from "react";
import { useEditor } from "../../../editor-context";
import { setGuestbookStatus, startNewGuestbookRound } from "../guestbook-actions";

const MAX_WISHES = 20;

export default function GuestbookSettings({ websiteId, initialGuestbook, onChange }) {
  const { save, savingKeys } = useEditor();
  const [guestbook, setGuestbook] = useState(() => ({
    status: initialGuestbook?.status ?? "OPEN",
    wishCount: initialGuestbook?.wishCount ?? 0,
    roundNumber: initialGuestbook?.roundNumber ?? 1,
  }));
  const [message, setMessage] = useState("");

  const isOpen = guestbook.status === "OPEN";
  const isFull = guestbook.wishCount >= MAX_WISHES;
  const isSaving = savingKeys.has("guestbook");

  async function run(action, successMessage) {
    setMessage("");
    const result = await save("guestbook", action);

    if (result?.guestbook) {
      setGuestbook(result.guestbook);
      onChange?.(result.guestbook);
      setMessage(successMessage);
    }
  }

  function handleToggle() {
    const nextOpen = !isOpen;

    run(
      () => setGuestbookStatus(websiteId, nextOpen),
      nextOpen ? "Visitors can leave wishes." : "Closed. Existing wishes stay visible.",
    );
  }

  function handleNewRound() {
    const confirmed = window.confirm(
      `Start round ${guestbook.roundNumber + 1}? The ${guestbook.wishCount} ` +
        "wish(es) from this round will no longer appear on your site, and " +
        "visitors can leave new wishes. This cannot be undone.",
    );

    if (!confirmed) return;

    run(() => startNewGuestbookRound(websiteId), "New round started. The guestbook is open.");
  }

  return (
    <div className="guestbook-settings">
      <p className="section-editor__hint">
        Round {guestbook.roundNumber}: {guestbook.wishCount} of {MAX_WISHES} wishes
        {isOpen && isFull ? ". This round is full." : "."}
      </p>

      <div className="guestbook-settings__row">
        <span id="guestbook-open-label" className="section-editor__label">
          Accept new wishes
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={isOpen}
          aria-labelledby="guestbook-open-label"
          className="section-block__switch"
          aria-disabled={isSaving}
          onClick={() => {
            if (!isSaving) handleToggle();
          }}
        >
          <span className="section-block__switch-thumb" />
        </button>
      </div>

      <div className="guestbook-settings__round">
        <p className="section-editor__hint">
          A new round hides this round&apos;s wishes and lets visitors leave{" "}
          {MAX_WISHES} more.
        </p>
        <button
          type="button"
          className="section-editor__button"
          onClick={handleNewRound}
          disabled={isSaving || guestbook.wishCount === 0}
        >
          Start a new round
        </button>
      </div>

      <p className="section-editor__hint guestbook-settings__message" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
