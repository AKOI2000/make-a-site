"use client";

import Image from "next/image";

const PHASE_TEXT = {
  waiting: "Waiting",
  processing: "Processing",
};

/**
 * A photo on its way up: its own thumbnail (read locally, so it shows at
 * once), a progress bar, and what's happening. Failed uploads say why and
 * offer to try again.
 */
export default function PendingPhoto({ item, onRetry, onDismiss }) {
  const { name, previewUrl, phase, progress, error } = item;
  const percent = Math.round(progress * 100);
  const isError = phase === "error";

  return (
    <li className="photo-manager__cell photo-pending" data-phase={phase}>
      <div className="photo-pending__thumb">
        {previewUrl && <Image src={previewUrl} alt="" fill sizes="12rem" unoptimized />}
      </div>

      <div className="photo-pending__body">
        <p className="photo-pending__name" title={name}>
          {name}
        </p>

        {isError ? (
          <>
            <p className="photo-pending__error" role="alert">
              {error}
            </p>
            <div className="photo-pending__actions">
              {item.canRetry && (
                <button type="button" className="section-editor__button" onClick={onRetry}>
                  Try again
                </button>
              )}
              <button type="button" className="section-editor__button" onClick={onDismiss}>
                Dismiss
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="photo-pending__phase">
              {phase === "uploading" ? `Uploading ${percent}%` : PHASE_TEXT[phase]}
            </p>
            <div
              className="photo-pending__track"
              role="progressbar"
              aria-label={`Uploading ${name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={phase === "processing" ? 100 : percent}
            >
              <span
                className="photo-pending__bar"
                style={{ transform: `scaleX(${phase === "processing" ? 1 : progress})` }}
              />
            </div>
          </>
        )}
      </div>
    </li>
  );
}
