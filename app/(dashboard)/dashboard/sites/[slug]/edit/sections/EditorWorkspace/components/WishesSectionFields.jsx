"use client";

import { useRef, useState } from "react";
import { SITE_URL } from "@/lib/site";
import CopyLinkButton from "@/app/(dashboard)/dashboard/components/CopyLinkButton/CopyLinkButton";
import { useEditor } from "../../../editor-context";
import { saveGuestbookEmail } from "../content-actions";
import EditorField from "./EditorField";
import GuestbookSettings from "./GuestbookSettings";

export default function WishesSectionFields({
  websiteId,
  slug,
  isPublished,
  initialGuestbook,
  initialGuestbookEmail = "",
  onGuestbookChange,
}) {
  const { save } = useEditor();
  const [guestbookEmail, setGuestbookEmail] = useState(initialGuestbookEmail);
  const [error, setError] = useState("");
  const lastSavedRef = useRef(JSON.stringify(initialGuestbookEmail.trim()));

  const guestbookUrl = `${SITE_URL}/${slug}/guestbook`;

  function handleEmailBlur() {
    const email = guestbookEmail.trim();

    if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      setError("Enter a valid email address, or leave it blank.");
      return;
    }

    setError("");
    setGuestbookEmail(email);

    const snapshot = JSON.stringify(email);
    if (lastSavedRef.current === snapshot) return;

    save("guestbook-email", () => saveGuestbookEmail(websiteId, email), {
      refreshPreview: false,
    }).then((result) => {
      if (!result?.error) lastSavedRef.current = snapshot;
    });
  }

  return (
    <>
      <GuestbookSettings
        websiteId={websiteId}
        initialGuestbook={initialGuestbook}
        onChange={onGuestbookChange}
      />

      {isPublished && (
        <div className="section-editor__share">
          <p className="section-editor__label">Guestbook link</p>
          <p className="section-editor__hint">
            Send it to friends so they can leave a wish.
          </p>
          <div className="section-editor__share-row">
            <a
              href={`/${slug}/guestbook`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {guestbookUrl.replace(/^https?:\/\//, "")}
            </a>
            <CopyLinkButton url={guestbookUrl} />
          </div>
        </div>
      )}

      <EditorField
        id="guestbook-email"
        type="email"
        label="Send extra wishes to"
        hint="When the guestbook is full, new wishes are emailed here. Leave it blank to use your account email."
        value={guestbookEmail}
        maxLength={254}
        placeholder="name@example.com"
        error={error}
        onChange={(value) => {
          setGuestbookEmail(value);
          setError("");
        }}
        onBlur={handleEmailBlur}
      />
    </>
  );
}
