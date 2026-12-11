"use client";

import { useState } from "react";

const ACCEPT = "image/jpeg,image/png,image/webp";

// Click to choose, or drag photos onto it. Each uploader needs its own id:
// two on one page used to share one, so a label could open the wrong input.
export default function PhotoUpload({
  id,
  label = "Add photos",
  isLoading,
  onUpload,
  multiple = true,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const isDisabled = isLoading;

  function handleFiles(files) {
    if (isDisabled || !files?.length) return;
    onUpload(files);
  }

  return (
    <div
      className="photo-upload"
      data-dragging={isDragging}
      data-disabled={isDisabled}
      onDragOver={(event) => {
        event.preventDefault();
        if (!isDisabled) setIsDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
    >
      <input
        id={id}
        className="photo-upload__input"
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        disabled={isDisabled}
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <label htmlFor={id} className="photo-upload__label">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
        </svg>
        <span className="photo-upload__title">
          {label}
        </span>
        <span className="photo-upload__hint">
          Click or drop {multiple ? "photos" : "a photo"} here. JPEG, PNG or WebP,
          up to 10 MB{multiple ? " each" : ""}.
        </span>
      </label>
    </div>
  );
}
