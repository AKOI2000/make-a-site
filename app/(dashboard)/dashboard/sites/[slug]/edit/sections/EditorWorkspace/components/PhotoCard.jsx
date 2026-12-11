"use client";

import Image from "next/image";
import { useState } from "react";

export default function PhotoCard({
  asset,
  imageUrl,
  isSaving,
  isReplacing,
  isDeleting,
  onFieldChange,
  onSave,
  onReplace,
  onDelete,
  isBusy,
  placeholderUrl,
  onImageLoad,
}) {
  // Which URL has finished loading; a new URL (after a replace) starts over.
  const [loadedUrl, setLoadedUrl] = useState(null);
  const isLoaded = loadedUrl === imageUrl;

  return (
    <figure className="photo-card">
      <div className="photo-card__image" data-loaded={isLoaded}>
        {/* Just uploaded: show the copy from this device until ours arrives. */}
        {placeholderUrl && !isLoaded && (
          <Image src={placeholderUrl} alt="" fill sizes="24rem" unoptimized />
        )}
        <Image
          key={imageUrl}
          className="photo-card__photo"
          src={imageUrl}
          alt={asset.altText || asset.caption || ""}
          fill
          sizes="24rem"
          unoptimized
          onLoad={() => {
            setLoadedUrl(imageUrl);
            onImageLoad?.(asset.id);
          }}
          onError={() => setLoadedUrl(imageUrl)}
        />
      </div>

      <div className="photo-card__fields">
        <label className="section-editor__label" htmlFor={`caption-${asset.id}`}>
          Caption
        </label>
        <input
          id={`caption-${asset.id}`}
          className="section-editor__control"
          type="text"
          value={asset.caption}
          placeholder="Our favourite memory"
          maxLength={300}
          onChange={(event) => onFieldChange(asset.id, "caption", event.target.value)}
        />

        <label className="section-editor__label" htmlFor={`alt-${asset.id}`}>
          Description for screen readers <span>(optional)</span>
        </label>
        <input
          id={`alt-${asset.id}`}
          className="section-editor__control"
          type="text"
          value={asset.altText}
          placeholder="What's in the photo"
          maxLength={300}
          onChange={(event) => onFieldChange(asset.id, "altText", event.target.value)}
        />

        <div className="photo-card__actions">
          <button
            type="button"
            className="section-editor__button"
            disabled={isBusy}
            onClick={() => onSave(asset)}
          >
            {isSaving ? "Saving…" : "Save details"}
          </button>

          <label
            className="section-editor__button"
            htmlFor={`replace-${asset.id}`}
            aria-disabled={isBusy}
          >
            {isReplacing ? "Replacing…" : "Replace"}
          </label>
          <input
            className="photo-card__replace-input"
            id={`replace-${asset.id}`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={isBusy}
            onChange={(event) => onReplace(asset, event)}
          />

          <button
            type="button"
            className="section-editor__button section-editor__button--danger"
            disabled={isBusy}
            onClick={() => onDelete(asset)}
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </figure>
  );
}
