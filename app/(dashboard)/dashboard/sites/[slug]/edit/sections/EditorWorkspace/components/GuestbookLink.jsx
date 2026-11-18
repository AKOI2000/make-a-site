"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";

export default function GuestbookLink({ href, url }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function handleCopy() {
    setCopyError(false);

    try {
      const absoluteUrl = new URL(url, window.location.origin).toString();
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <section className="editor-workspace__guestbook-card" aria-labelledby="guestbook-link-title">
      <div className="editor-workspace__guestbook-copy">
        <span className="editor-workspace__eyebrow">SHARE WITH FRIENDS</span>
        <h3 id="guestbook-link-title">Guestbook link</h3>
        <p>Let friends leave a birthday wish on this site.</p>
      </div>

      <p className="editor-workspace__guestbook-url" title={url}>
        {url}
      </p>

      <div className="editor-workspace__guestbook-actions">
        <a href={href} target="_blank" rel="noreferrer">
          Open guestbook
          <ExternalLink size={15} aria-hidden="true" />
        </a>
        <button type="button" onClick={handleCopy}>
          {copied ? (
            <Check size={15} aria-hidden="true" />
          ) : (
            <Copy size={15} aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>

      <p className="editor-workspace__guestbook-status" aria-live="polite">
        {copyError ? "Could not copy. Select the link above to copy it." : ""}
      </p>
    </section>
  );
}
