"use client";

import { useEffect, useRef, useState } from "react";
import "./CopyLinkButton.scss";

// "Copy link" that briefly becomes "Copied". Both labels share one grid
// cell so the button keeps its width while they cross-fade.
export default function CopyLinkButton({ url, label = "Copy link", className = "" }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (insecure origin, permissions); the link
      // is shown beside the button to copy by hand.
    }
  }

  return (
    <>
      <button
        type="button"
        className={`copy-link ${className}`}
        data-copied={copied}
        aria-label={label}
        onClick={handleCopy}
      >
        <span className="copy-link__label" aria-hidden="true">
          {label}
        </span>
        <span className="copy-link__label" aria-hidden="true">
          Copied
        </span>
      </button>
      <span className="copy-link__live" role="status">
        {copied ? "Link copied" : ""}
      </span>
    </>
  );
}
