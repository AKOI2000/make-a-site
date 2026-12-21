"use client";

import { ImagePlus } from "lucide-react";
import { PHOTO_TYPES } from "../../guestbook-shared";

export default function GuestbookPhotoPicker({
  photo,
  photoError,
  isSending,
  onChange,
  onRemove,
}) {
  return (
    <div className="guestbook__field">
      <span className="guestbook__label" id="photo-label">
        Photo <span>(optional)</span>
      </span>
      <input
        id="photo"
        className="guestbook__file"
        type="file"
        accept={PHOTO_TYPES.join(",")}
        onChange={onChange}
        aria-labelledby="photo-label"
        aria-describedby="photo-hint"
      />

      {photo ? (
        <div className="guestbook__photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt="" />
          <span className="guestbook__photo-name">{photo.file.name}</span>
          <label
            htmlFor="photo"
            className="guestbook__text-button"
            aria-disabled={isSending}
          >
            Change
          </label>
          <button
            type="button"
            className="guestbook__text-button"
            onClick={onRemove}
            disabled={isSending}
          >
            Remove
          </button>
        </div>
      ) : (
        <label htmlFor="photo" className="guestbook__pick">
          <ImagePlus size={20} strokeWidth={1.6} aria-hidden="true" />
          Add a photo
        </label>
      )}

      <span
        className="guestbook__hint"
        id="photo-hint"
        data-error={Boolean(photoError)}
        role={photoError ? "alert" : undefined}
      >
        {photoError || "JPEG, PNG or WebP, up to 10 MB."}
      </span>
    </div>
  );
}
