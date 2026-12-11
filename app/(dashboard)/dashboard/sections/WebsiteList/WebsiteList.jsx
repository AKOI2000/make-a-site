"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { getTemplateById } from "@/lib/templates/registry";
import { SITE_URL } from "@/lib/site";
import DeleteWebsiteModal from "@/app/components/modals/DeleteWebsiteModal/DeleteWebsiteModal";
import ActionMenu from "../../components/ActionMenu/ActionMenu";
import CopyLinkButton from "../../components/CopyLinkButton/CopyLinkButton";

import "./WebsiteList.scss";

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

function formatUpdated(date) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getWishSummary(website) {
  if (website.status !== "PUBLISHED" || !website.guestbookStatus) return null;

  const count = website.wishCount;
  const wishes = count === 1 ? "1 wish" : `${count} wishes`;

  if (website.guestbookStatus !== "OPEN") {
    return `Guestbook closed, ${wishes} this round`;
  }

  return count === 0 ? "No wishes yet this round" : `${wishes} this round`;
}

export default function WebsiteList({ websites = [] }) {
  const router = useRouter();

  const [selectedWebsite, setSelectedWebsite] = useState(null);
  const [deletingWebsiteId, setDeletingWebsiteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  function openDeleteDialog(website) {
    setDeleteError("");
    setSelectedWebsite(website);
  }

  function closeDeleteDialog() {
    if (deletingWebsiteId) return;

    setSelectedWebsite(null);
    setDeleteError("");
  }

  async function handleDeleteWebsite() {
    if (!selectedWebsite || deletingWebsiteId) return;

    const websiteId = selectedWebsite.id;

    try {
      setDeletingWebsiteId(websiteId);
      setDeleteError("");

      const response = await fetch(
        `/api/websites/${encodeURIComponent(websiteId)}`,
        { method: "DELETE" },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "The website could not be deleted.");
      }

      setSelectedWebsite(null);
      router.refresh();
    } catch (error) {
      console.error("Website deletion failed:", error);

      setDeleteError(error.message || "Something went wrong. Please try again.");
    } finally {
      setDeletingWebsiteId(null);
    }
  }

  return (
    <section className="website-list" aria-label="Your websites">
      {websites.length > 0 ? (
        <ul className="website-list__rows">
          {websites.map((website) => {
            const template = getTemplateById(website.templateId);
            const isPublished = website.status === "PUBLISHED";
            const editHref = `/dashboard/sites/${website.slug}/edit`;
            const wishSummary = getWishSummary(website);

            return (
              <li className="site-row" key={website.id}>
                <Link
                  href={editHref}
                  className="site-row__preview"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {template?.previewImage && (
                    <Image
                      src={template.previewImage}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 22rem"
                      className="site-row__preview-image"
                    />
                  )}
                </Link>

                <div className="site-row__body">
                  <div className="site-row__heading">
                    <h3 className="site-row__title">
                      <Link href={editHref}>
                        {website.title || "Untitled website"}
                      </Link>
                    </h3>

                    <span
                      className={`site-row__status site-row__status--${isPublished ? "published" : "draft"}`}
                    >
                      {isPublished ? "Published" : "Draft"}
                    </span>
                  </div>

                  {isPublished ? (
                    <div className="site-row__link">
                      <a
                        href={`/${website.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-row__url"
                      >
                        {SITE_HOST}/{website.slug}
                      </a>
                      <CopyLinkButton url={`${SITE_URL}/${website.slug}`} />
                    </div>
                  ) : (
                    <p className="site-row__meta">
                      Not published yet. Publish it from the editor to get a
                      link to send.
                    </p>
                  )}

                  <p className="site-row__meta">
                    {wishSummary ? `${wishSummary}. ` : ""}Updated{" "}
                    {formatUpdated(website.updatedAt)}
                  </p>

                  <div className="site-row__actions">
                    <Link href={editHref} className="site-row__button">
                      Edit
                    </Link>

                    {isPublished ? (
                      <Link
                        href={`/${website.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-row__button"
                      >
                        View site
                      </Link>
                    ) : (
                      <Link
                        href={`/dashboard/sites/${website.slug}/preview`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-row__button"
                      >
                        Preview
                      </Link>
                    )}

                    <ActionMenu
                      label={`More actions for ${website.title || "this website"}`}
                      items={[
                        ...(isPublished
                          ? [
                              {
                                label: "Open preview",
                                href: `/dashboard/sites/${website.slug}/preview`,
                                external: true,
                              },
                            ]
                          : []),
                        {
                          label: "Delete website",
                          danger: true,
                          onSelect: () => openDeleteDialog(website),
                        },
                      ]}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="website-list__empty">
          <h2 className="website-list__empty-title">
            Your first gift website starts here
          </h2>

          <p className="website-list__empty-description">
            Pick a template, add photos and a message, then send the link to
            someone you love.
          </p>

          <Link href="/dashboard/create" className="website-list__create-button">
            Create your first website
          </Link>
        </div>
      )}

      <DeleteWebsiteModal
        website={selectedWebsite}
        isDeleting={Boolean(deletingWebsiteId)}
        error={deleteError}
        onClose={closeDeleteDialog}
        onConfirm={handleDeleteWebsite}
      />
    </section>
  );
}
