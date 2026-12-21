"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH } from "../guestbook-shared";
import WishPreview from "./GuestbookForm/WishPreview";

/**
 * A guest's wish as it shows on the website, with the way back to it.
 * Used straight after sending (focus moves here so it is read out) and for
 * a guest who comes back after sending one: each visitor gets one wish per
 * round. While the guestbook is open they can fix or delete it.
 */
export default function SentWish({
  slug,
  recipientName,
  wish: initialWish,
  returning = false,
  canEdit = false,
  onDeleted,
}) {
  const router = useRouter();
  const [wish, setWish] = useState(initialWish);
  const [mode, setMode] = useState("view"); // view | edit | confirm-delete
  const [draftName, setDraftName] = useState(initialWish.name);
  const [draftMessage, setDraftMessage] = useState(initialWish.message);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const headingRef = useRef(null);
  const nameRef = useRef(null);
  const editButtonRef = useRef(null);
  const deleteButtonRef = useRef(null);
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!returning) headingRef.current?.focus();
  }, [returning]);

  const endpoint = `/api/public/websites/${encodeURIComponent(slug)}/guestbook/wish`;
  const where = recipientName ? `${recipientName}'s birthday website` : "the birthday website";
  const isEditing = mode === "edit";

  function startEditing() {
    setDraftName(wish.name);
    setDraftMessage(wish.message);
    setError("");
    setNotice("");
    setMode("edit");
    requestAnimationFrame(() => nameRef.current?.focus());
  }

  function cancelEditing() {
    setMode("view");
    setError("");
    requestAnimationFrame(() => editButtonRef.current?.focus());
  }

  function askToDelete() {
    setError("");
    setNotice("");
    setMode("confirm-delete");
    requestAnimationFrame(() => confirmRef.current?.focus());
  }

  function keepWish() {
    setMode("view");
    requestAnimationFrame(() => deleteButtonRef.current?.focus());
  }

  async function saveChanges(event) {
    event.preventDefault();
    if (isBusy) return;

    const guestName = draftName.trim();
    const message = draftMessage.trim();

    if (!guestName || !message) {
      setError(!guestName ? "Add your name, so they know who it's from." : "Your wish can't be empty.");
      return;
    }

    setIsBusy(true);
    setError("");

    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName, message }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(result.message || "Your wish couldn't be updated.");

      setWish((current) => ({ ...current, name: guestName, message }));
      setMode("view");
      setNotice("Your changes are saved.");
      requestAnimationFrame(() => editButtonRef.current?.focus());
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsBusy(false);
    }
  }

  async function deleteWish() {
    if (isBusy) return;

    setIsBusy(true);
    setError("");

    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(result.message || "Your wish couldn't be deleted.");

      if (onDeleted) onDeleted();
      else router.refresh(); // The page then shows the form again.
    } catch (deleteError) {
      setError(deleteError.message);
      setIsBusy(false);
    }
  }

  const previewName = isEditing ? draftName.trim() : wish.name;
  const previewMessage = isEditing ? draftMessage.trim() : wish.message;

  return (
    <section className="guestbook-sent" aria-labelledby="guestbook-sent-title">
      <div className="guestbook-sent__text">
        <h1 id="guestbook-sent-title" ref={headingRef} tabIndex={-1}>
          {isEditing ? "Edit your wish" : returning ? "You've sent your wish" : "Your wish is in"}
        </h1>
        <p>This is how it looks on {where}.</p>
      </div>

      {isEditing && (
        <form className="guestbook__form guestbook-sent__edit" onSubmit={saveChanges} aria-busy={isBusy} noValidate>
          <div className="guestbook__field">
            <label htmlFor="edit-guestName">Your name</label>
            <input
              ref={nameRef}
              id="edit-guestName"
              type="text"
              value={draftName}
              onChange={(event) => {
                setDraftName(event.target.value);
                setError("");
              }}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="name"
              readOnly={isBusy}
            />
          </div>

          <div className="guestbook__field">
            <label htmlFor="edit-message">Your wish</label>
            <textarea
              id="edit-message"
              value={draftMessage}
              onChange={(event) => {
                setDraftMessage(event.target.value);
                setError("");
              }}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={6}
              aria-describedby="edit-message-count"
              readOnly={isBusy}
            />
            <span className="guestbook__count" id="edit-message-count" aria-live="polite">
              {draftMessage.length.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()}
            </span>
            {wish.photoUrl && (
              <span className="guestbook__hint">
                To change the photo, delete this wish and write a new one.
              </span>
            )}
          </div>

          {error && (
            <p className="guestbook__error" role="alert">
              {error}
            </p>
          )}

          <div className="guestbook-sent__actions">
            <button type="submit" className="guestbook-button guestbook-button--primary" disabled={isBusy}>
              {isBusy ? "Saving…" : "Save changes"}
            </button>
            <button type="button" className="guestbook-button" onClick={cancelEditing} disabled={isBusy}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <WishPreview
        name={previewName}
        message={previewMessage}
        photoUrl={wish.photoUrl}
        label="Your wish"
      />

      {!isEditing && (
        <div className="guestbook-sent__actions">
          <Link className="guestbook-button guestbook-button--primary" href={`/${encodeURIComponent(slug)}`}>
            {recipientName ? `See ${recipientName}'s website` : "See the website"}
          </Link>

          {canEdit && mode === "view" && (
            <div className="guestbook-sent__manage">
              <button ref={editButtonRef} type="button" className="guestbook__text-button" onClick={startEditing}>
                Edit your wish
              </button>
              <button
                ref={deleteButtonRef}
                type="button"
                className="guestbook__text-button guestbook__text-button--danger"
                onClick={askToDelete}
              >
                Delete it
              </button>
            </div>
          )}

          {mode === "confirm-delete" && (
            <div className="guestbook-sent__confirm" role="group" aria-labelledby="guestbook-confirm-text">
              <p id="guestbook-confirm-text" ref={confirmRef} tabIndex={-1}>
                Delete your wish? It will be removed from {where}.
              </p>
              <div className="guestbook-sent__confirm-actions">
                <button type="button" className="guestbook-button guestbook-button--danger" onClick={deleteWish} disabled={isBusy}>
                  {isBusy ? "Deleting…" : "Delete wish"}
                </button>
                <button type="button" className="guestbook-button" onClick={keepWish} disabled={isBusy}>
                  Keep it
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="guestbook__error" role="alert">
              {error}
            </p>
          )}
          <p className="guestbook-sent__notice" role="status">
            {notice}
          </p>
        </div>
      )}
    </section>
  );
}
