"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Coffee, X } from "lucide-react";
import { publishWebsite } from "./publish-actions";
import { useEditor } from "../../editor-context";
import { SITE_URL, SUPPORT_URL } from "@/lib/site";
import ActionMenu from "@/app/(dashboard)/dashboard/components/ActionMenu/ActionMenu";
import CopyLinkButton from "@/app/(dashboard)/dashboard/components/CopyLinkButton/CopyLinkButton";
import DeleteWebsiteModal from "@/app/components/modals/DeleteWebsiteModal/DeleteWebsiteModal";
import "./EditorHeader.scss";

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

function SaveStatus() {
  const { savingKeys, failure, savedAt, retry } = useEditor();

  if (failure) {
    return (
      <p className="save-status save-status--error" role="alert">
        <span>Couldn&apos;t save. {failure.message}</span>
        <button type="button" className="save-status__retry" onClick={retry}>
          Retry
        </button>
      </p>
    );
  }

  if (savingKeys.size > 0) {
    // Fades in after 300ms (CSS), so quick saves never flicker.
    return (
      <p className="save-status save-status--saving" role="status">
        Saving…
      </p>
    );
  }

  if (savedAt) {
    // Keyed so the fade-out restarts on every save.
    return (
      <p key={savedAt} className="save-status save-status--saved" role="status">
        Saved
      </p>
    );
  }

  return <p className="save-status" role="status" />;
}

function useDeleteWebsite(website) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    if (isDeleting) return;

    setIsDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/websites/${encodeURIComponent(website.id)}`, {
        method: "DELETE",
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "The website could not be deleted.");
      }

      // This editor page no longer exists, so leave it.
      router.replace("/dashboard/sites");
      router.refresh();
    } catch (deleteError) {
      setError(deleteError.message || "Something went wrong. Please try again.");
      setIsDeleting(false);
    }
  }

  return {
    open: () => {
      setError("");
      setIsOpen(true);
    },
    modal: (
      <DeleteWebsiteModal
        website={isOpen ? { id: website.id, title: website.title } : null}
        isDeleting={isDeleting}
        error={error}
        onClose={() => {
          if (!isDeleting) setIsOpen(false);
        }}
        onConfirm={confirm}
      />
    ),
  };
}

export default function EditorHeader({ website, showPreviewLink }) {
  const { save } = useEditor();
  const [isPublished, setIsPublished] = useState(website.status === "PUBLISHED");
  const [showSupportBanner, setShowSupportBanner] = useState(false);
  const [isPending, startTransition] = useTransition();
  const deletion = useDeleteWebsite(website);

  const siteUrl = `${SITE_URL}/${website.slug}`;
  const previewHref = `/dashboard/sites/${website.slug}/preview`;

  function handlePublish() {
    const wasDraft = !isPublished;

    startTransition(async () => {
      const result = await save("publish", () => publishWebsite(website.id), {
        refreshPreview: false,
      });

      if (result?.success) {
        setIsPublished(true);
        if (wasDraft) setShowSupportBanner(true);
      }
    });
  }

  const menuItems = [
    { label: "Open preview in a new tab", href: previewHref, external: true },
    ...(isPublished
      ? [{ label: "Open live site", href: `/${website.slug}`, external: true }]
      : []),
    { label: "Delete website", danger: true, onSelect: deletion.open },
  ];

  return (
    <>
      <header className="editor-header">
        <div className="editor-header__identity">
          <div className="editor-header__heading">
            <h1 className="editor-header__title">{website.title || "Untitled website"}</h1>
            <span
              className={`editor-header__status editor-header__status--${isPublished ? "published" : "draft"}`}
            >
              {isPublished ? "Published" : "Draft"}
            </span>
          </div>

          {isPublished ? (
            <div className="editor-header__link">
              <a href={`/${website.slug}`} target="_blank" rel="noopener noreferrer">
                {SITE_HOST}/{website.slug}
              </a>
              <CopyLinkButton url={siteUrl} />
            </div>
          ) : (
            <p className="editor-header__hint">Only you can see it until you publish.</p>
          )}
        </div>

        <div className="editor-header__actions">
          <SaveStatus />

          {showPreviewLink && (
            <a
              href={previewHref}
              target="_blank"
              rel="noopener noreferrer"
              className="editor-header__secondary"
            >
              Preview
            </a>
          )}

          <button
            type="button"
            className="editor-header__publish"
            data-pending={isPending}
            disabled={isPending}
            onClick={handlePublish}
            title={isPublished ? "Publish your latest changes to the live site" : undefined}
          >
            <span className="editor-header__publish-label">
              {isPublished ? "Update live site" : "Publish"}
            </span>
            <span className="editor-header__publish-label" aria-hidden="true">
              {isPublished ? "Updating" : "Publishing"}
            </span>
          </button>

          <ActionMenu label="More actions" items={menuItems} align="end" />
        </div>

        {deletion.modal}
      </header>

      {showSupportBanner && (
        <div className="editor-support" role="status">
          <p className="editor-support__text">
            <Coffee className="editor-support__icon" aria-hidden="true" />
            <span>
              Your gift is live. Make-A-Site is free to use — if it made their
              day,{" "}
              <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="editor-support__link"
              >
                buy us a coffee
              </a>
              .
            </span>
          </p>
          <button
            type="button"
            className="editor-support__dismiss"
            onClick={() => setShowSupportBanner(false)}
            aria-label="Dismiss support note"
          >
            <X aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
