"use client";

import { ImagePlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { uploadWithProgress } from "@/app/lib/upload-with-progress";
import {
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PHOTO_SIZE,
  MAX_WISHES,
  PHOTO_TYPES,
} from "../../guestbook-shared";
import GuestbookNotice from "../GuestbookNotice";
import SentWish from "../SentWish";
import WishPreview from "./WishPreview";
import "./GuestBookForm.scss";

// The counter appears once the message gets close to the limit.
const COUNTER_FROM = MAX_MESSAGE_LENGTH - 400;
// The remaining spaces are only mentioned when they are running out.
const SPACES_WARNING_FROM = 5;

// Starting lines for anyone facing an empty box. Tapping one fills it in;
// they only show while the message is empty.
const PROMPTS = [
  { label: "A favourite memory", text: "My favourite memory of us is " },
  { label: "Something you admire", text: "Something I admire about you is " },
  { label: "A wish for this year", text: "This year, I wish you " },
];

/** "Tunde, Bisi and 6 others have written already." */
function describeWriters(names) {
  const recent = [...names].reverse();
  const [first, second, third] = recent;

  if (recent.length === 0) return "Be the first to write one.";
  if (recent.length === 1) return `${first} has written one already.`;
  if (recent.length === 2) return `${first} and ${second} have written already.`;
  if (recent.length === 3) return `${first}, ${second} and ${third} have written already.`;
  return `${first}, ${second} and ${recent.length - 2} others have written already.`;
}

// Phones can reload the page while a guest picks a photo or switches apps,
// so the name and message are kept on the device until the wish is sent.
function readDraft(key) {
  try {
    const draft = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return draft && typeof draft === "object" ? draft : null;
  } catch {
    return null;
  }
}

function writeDraft(key, guestName, message) {
  try {
    if (guestName || message) {
      window.localStorage.setItem(key, JSON.stringify({ guestName, message }));
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Private mode or storage full: the draft just isn't kept.
  }
}

function getPhotoError(file) {
  if (!PHOTO_TYPES.includes(file.type)) return "Choose a JPEG, PNG or WebP photo.";
  if (file.size === 0 || file.size > MAX_PHOTO_SIZE) return "This photo is over 10 MB. Choose a smaller one.";
  return "";
}

export default function GuestbookForm({
  slug,
  recipientName,
  initialWishCount = 0,
  writerNames = [],
}) {
  const [guestName, setGuestName] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState(null); // { file, url }
  const [photoError, setPhotoError] = useState("");
  const [wishCount, setWishCount] = useState(initialWishCount);
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [closedKind, setClosedKind] = useState(null); // closed | full
  const [sentWish, setSentWish] = useState(null);

  const nameRef = useRef(null);
  const messageRef = useRef(null);
  const sheetRef = useRef(null);
  const urlsRef = useRef(new Set());
  const draftKey = `guestbook-draft:${slug}`;

  const isSending = status === "sending";
  const spacesLeft = Math.max(0, MAX_WISHES - wishCount);
  const forName = recipientName ? ` for ${recipientName}` : "";

  // Free every local photo preview when the page goes away.
  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  // Bring back a draft left on this device. Runs after hydration, since the
  // server cannot see it.
  useEffect(() => {
    const draft = readDraft(draftKey);
    if (!draft) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring from storage once
    if (typeof draft.guestName === "string") setGuestName(draft.guestName.slice(0, MAX_NAME_LENGTH));
    if (typeof draft.message === "string") setMessage(draft.message.slice(0, MAX_MESSAGE_LENGTH));
  }, [draftKey]);

  function changeName(value) {
    setGuestName(value);
    setError("");
    writeDraft(draftKey, value, message);
  }

  function changeMessage(value) {
    setMessage(value);
    setError("");
    writeDraft(draftKey, guestName, value);
  }

  function applyPrompt(text) {
    changeMessage(text);
    requestAnimationFrame(() => {
      const box = messageRef.current;
      if (!box) return;
      box.focus();
      box.setSelectionRange(text.length, text.length);
    });
  }

  function openPreview() {
    sheetRef.current?.showModal();
  }

  function closePreview() {
    sheetRef.current?.close();
  }

  function makePhotoUrl(file) {
    const url = URL.createObjectURL(file);
    urlsRef.current.add(url);
    return url;
  }

  function releasePhotoUrl(url) {
    if (!url) return;
    URL.revokeObjectURL(url);
    urlsRef.current.delete(url);
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isSending) return;

    const fileError = getPhotoError(file);
    setPhotoError(fileError);
    if (fileError) return;

    releasePhotoUrl(photo?.url);
    setPhoto({ file, url: makePhotoUrl(file) });
  }

  function removePhoto() {
    releasePhotoUrl(photo?.url);
    setPhoto(null);
    setPhotoError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSending) return;

    const name = guestName.trim();
    const wish = message.trim();

    if (!name || !wish) {
      setError(!name ? "Add your name, so they know who it's from." : "Write your wish first.");
      (!name ? nameRef.current : event.currentTarget.elements.message)?.focus();
      return;
    }

    setError("");
    setProgress(0);
    setIsProcessing(false);
    setStatus("sending");

    const formData = new FormData();
    formData.append("guestName", name);
    formData.append("message", wish);
    if (photo) formData.append("photo", photo.file);

    try {
      const { ok, status: httpStatus, body } = await uploadWithProgress(
        `/api/public/websites/${encodeURIComponent(slug)}/guestbook`,
        formData,
        {
          onProgress: setProgress,
          // Uploaded; the server is now converting the photo.
          onSent: () => setIsProcessing(true),
        },
      );

      if (!ok) {
        // The owner closed the guestbook after this page was loaded.
        if (httpStatus === 403) {
          setClosedKind("closed");
          return;
        }

        if (httpStatus === 409 && /full|20 wishes/i.test(body.message ?? "")) {
          setWishCount(MAX_WISHES);
          setClosedKind("full");
          return;
        }

        throw new Error(body.message || "Your wish could not be sent. Please try again.");
      }

      // The photo preview now belongs to the confirmation card.
      setSentWish({ name, message: wish, photoUrl: photo?.url ?? null });
      setWishCount((count) => Math.min(count + 1, MAX_WISHES));
      setGuestName("");
      setMessage("");
      setPhoto(null);
      writeDraft(draftKey, "", "");
      setStatus("sent");
    } catch (submitError) {
      setError(
        submitError.message === "Network error"
          ? "The connection dropped before your wish was sent. Please try again."
          : submitError.message,
      );
      setStatus("idle");
    } finally {
      setProgress(0);
      setIsProcessing(false);
    }
  }

  if (closedKind) {
    return <GuestbookNotice kind={closedKind} recipientName={recipientName} />;
  }

  if (status === "sent" && sentWish) {
    return (
      <SentWish
        slug={slug}
        recipientName={recipientName}
        wish={sentWish}
        canEdit
        onDeleted={() => {
          releasePhotoUrl(sentWish.photoUrl);
          setSentWish(null);
          setWishCount((count) => Math.max(0, count - 1));
          setStatus("idle");
        }}
      />
    );
  }

  const percent = Math.round(progress * 100);
  let sendingLabel = "Sending…";
  if (photo && isProcessing) sendingLabel = "Adding your photo…";
  else if (photo && percent > 0) sendingLabel = `Sending… ${percent}%`;

  return (
    <div className="guestbook">
      <section className="guestbook__compose" aria-labelledby="guestbook-title">
        <header className="guestbook__header">
          <h1 id="guestbook-title">
            {recipientName ? `Write ${recipientName} a birthday wish` : "Write a birthday wish"}
          </h1>
          <p>
            {recipientName
              ? `It'll appear on ${recipientName}'s birthday website, with your name.`
              : "It'll appear on the birthday website, with your name."}
          </p>
          <p className="guestbook__writers">{describeWriters(writerNames)}</p>
          {spacesLeft <= SPACES_WARNING_FROM && (
            <p className="guestbook__spaces">
              Only {spacesLeft} {spacesLeft === 1 ? "space" : "spaces"} left.
            </p>
          )}
        </header>

        <form className="guestbook__form" onSubmit={handleSubmit} aria-busy={isSending} noValidate>
          <div className="guestbook__field">
            <label htmlFor="guestName">Your name</label>
            <span className="guestbook__hint" id="guestName-hint">Shown above your wish</span>
            <input
              ref={nameRef}
              id="guestName"
              name="guestName"
              type="text"
              value={guestName}
              onChange={(event) => changeName(event.target.value)}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="name"
              aria-describedby="guestName-hint"
              readOnly={isSending}
              required
            />
          </div>

          <div className="guestbook__field">
            <label htmlFor="message">Your wish</label>
            <textarea
              ref={messageRef}
              id="message"
              name="message"
              value={message}
              onChange={(event) => changeMessage(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={6}
              aria-describedby={message.length >= COUNTER_FROM ? "message-count" : undefined}
              readOnly={isSending}
              required
            />
            {!message && (
              <div className="guestbook__prompts" role="group" aria-label="Ideas to start with">
                {PROMPTS.map((prompt) => (
                  <button
                    key={prompt.label}
                    type="button"
                    className="guestbook__prompt"
                    onClick={() => applyPrompt(prompt.text)}
                  >
                    {prompt.label}
                  </button>
                ))}
              </div>
            )}
            {message.length >= COUNTER_FROM && (
              <span className="guestbook__count" id="message-count" aria-live="polite">
                {message.length.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()}
              </span>
            )}
          </div>

          <div className="guestbook__field">
            <span className="guestbook__label" id="photo-label">
              Photo <span>(optional)</span>
            </span>
            <input
              id="photo"
              className="guestbook__file"
              type="file"
              accept={PHOTO_TYPES.join(",")}
              onChange={handlePhotoChange}
              aria-labelledby="photo-label"
              aria-describedby="photo-hint"
            />

            {photo ? (
              <div className="guestbook__photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" />
                <span className="guestbook__photo-name">{photo.file.name}</span>
                <label htmlFor="photo" className="guestbook__text-button" aria-disabled={isSending}>
                  Change
                </label>
                <button type="button" className="guestbook__text-button" onClick={removePhoto} disabled={isSending}>
                  Remove
                </button>
              </div>
            ) : (
              <label htmlFor="photo" className="guestbook__pick">
                <ImagePlus size={20} strokeWidth={1.6} aria-hidden="true" />
                Add a photo
              </label>
            )}

            <span className="guestbook__hint" id="photo-hint" data-error={Boolean(photoError)} role={photoError ? "alert" : undefined}>
              {photoError || "JPEG, PNG or WebP, up to 10 MB."}
            </span>
          </div>

          <button type="button" className="guestbook__preview-button" onClick={openPreview}>
            Preview your wish
          </button>

          {error && (
            <p className="guestbook__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="guestbook-button guestbook-button--primary guestbook__submit" data-pending={isSending}>
            <span className="guestbook__submit-label" aria-hidden={isSending}>Send wish</span>
            <span className="guestbook__submit-label" aria-hidden={!isSending}>
              {sendingLabel}
            </span>
          </button>
        </form>
      </section>

      <aside className="guestbook__preview" aria-label={`Preview of your wish${forName}`}>
        <WishPreview name={guestName.trim()} message={message.trim()} photoUrl={photo?.url} />
        <p className="guestbook__preview-note">How it will look on the website</p>
      </aside>

      {/* Phones: the same preview in a bottom sheet. */}
      <dialog
        ref={sheetRef}
        className="guestbook-sheet"
        aria-labelledby="guestbook-sheet-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closePreview();
        }}
      >
        <div className="guestbook-sheet__head">
          <h2 id="guestbook-sheet-title">How it will look on the website</h2>
          <button type="button" className="guestbook__text-button" onClick={closePreview}>
            Close
          </button>
        </div>
        <WishPreview name={guestName.trim()} message={message.trim()} photoUrl={photo?.url} />
      </dialog>
    </div>
  );
}
