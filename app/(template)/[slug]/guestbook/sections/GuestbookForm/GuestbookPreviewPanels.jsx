"use client";

import WishPreview from "./WishPreview";

export default function GuestbookPreviewPanels({
  name,
  message,
  photoUrl,
  forName,
  sheetRef,
  onClose,
}) {
  return (
    <>
      <aside
        className="guestbook__preview"
        aria-label={`Preview of your wish${forName}`}
      >
        <WishPreview name={name} message={message} photoUrl={photoUrl} />
        <p className="guestbook__preview-note">How it will look on the website</p>
      </aside>

      {/* Phones: the same preview in a bottom sheet. */}
      <dialog
        ref={sheetRef}
        className="guestbook-sheet"
        aria-labelledby="guestbook-sheet-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div className="guestbook-sheet__head">
          <h2 id="guestbook-sheet-title">How it will look on the website</h2>
          <button
            type="button"
            className="guestbook__text-button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <WishPreview name={name} message={message} photoUrl={photoUrl} />
      </dialog>
    </>
  );
}
