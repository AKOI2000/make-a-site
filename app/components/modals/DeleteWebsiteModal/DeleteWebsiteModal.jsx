
"use client";

import "./DeleteWebsiteModal.scss";

export default function DeleteWebsiteModal({
  website,
  isDeleting,
  error,
  onClose,
  onConfirm,
}) {
  if (!website) return null;

  return (
    <div
      className="website-delete-dialog"
      onClick={onClose}
    >
      <div
        className="website-delete-dialog__content"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="website-delete-title"
        aria-describedby="website-delete-description"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="website-delete-dialog__icon">
          !
        </div>

        <h2
          className="website-delete-dialog__title"
          id="website-delete-title"
        >
          Delete website?
        </h2>

        <p
          className="website-delete-dialog__description"
          id="website-delete-description"
        >
          Are you sure you want to delete{" "}
          <strong>
            {website.title || "Untitled website"}
          </strong>
          ? This will permanently delete the website, its photos,
          and all guestbook wishes. This action cannot be undone.
        </p>

        {error && (
          <p
            className="website-delete-dialog__error"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="website-delete-dialog__actions">
          <button
            type="button"
            className="website-delete-dialog__cancel"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="website-delete-dialog__confirm"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete permanently"}
          </button>
        </div>
      </div>
    </div>
  );
}
