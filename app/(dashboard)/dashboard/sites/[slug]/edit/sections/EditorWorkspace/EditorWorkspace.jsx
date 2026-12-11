import Image from "next/image";
import Link from "next/link";
import { getTemplateById } from "@/lib/templates/registry";
import SectionControls from "./SectionControls";
import GuestbookLink from "./components/GuestbookLink";
import DeleteWebsiteButton from "./components/DeleteWebsiteButton";
import "./EditorWorkspace.scss";

export default function EditorWorkspace({ website }) {
  const template = getTemplateById(website.templateId);
  const previewHref = `/dashboard/sites/${website.slug}/preview`;
  const siteUrl = `/${encodeURIComponent(website.slug)}`;
  const guestbookPath = `/${encodeURIComponent(website.slug)}/guestbook`;
  const guestbookUrl = process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}${guestbookPath}`
    : guestbookPath;

  const sections =
    Array.isArray(website.sections) && website.sections.length > 0
      ? website.sections
      : (template?.defaultSections ?? []);

  return (
    <main className="editor-workspace">
      {website.status === "PUBLISHED" && (
        <GuestbookLink href={guestbookPath} url={guestbookUrl} />
      )}

      <aside className="editor-workspace__panel">
        <div className="editor-workspace__panel-header">
          <span className="editor-workspace__eyebrow">YOUR WEBSITE</span>

          <h2 className="editor-workspace__panel-title">Make it personal</h2>

          <p className="editor-workspace__panel-description">
            Add the little details that make this gift yours.
          </p>
        </div>

        <SectionControls
          websiteId={website.id}
          initialSections={sections}
          initialContent={website.content}
          initialGuestbookEmail={website.guestbookEmail ?? ""}
          initialGuestbook={website.guestbook}
        />
      </aside>

      <section className="editor-workspace__preview-area">
        <div className="editor-workspace__preview-toolbar">
          <div>
            <span className="editor-workspace__preview-label">
              WEBSITE PREVIEW
            </span>
            <p>See how your website will look.</p>
          </div>
        </div>

        <div className="editor-workspace__preview-placeholder">
          {template?.previewImage ? (
            <div className="editor-workspace__image-wrapper">
              <Image
                src={template.previewImage}
                alt={`${template.name} template preview`}
                width={1200}
                height={750}
                priority
                className="editor-workspace__template-image"
              />
            </div>
          ) : (
            <div className="editor-workspace__image-fallback">
              <span className="editor-workspace__eyebrow">
                TEMPLATE PREVIEW
              </span>
              <p>Preview image unavailable.</p>
            </div>
          )}

          <div className="editor-workspace__preview-placeholder-content">
            <span className="editor-workspace__eyebrow">
              YOUR SELECTED TEMPLATE
            </span>

            <h2>{template?.name ?? website.templateId}</h2>

            <p>{template?.description ?? "Your selected website template."}</p>

            <div className="editor-workspace__preview-actions">
              <Link
                href={previewHref}
                className="editor-workspace__preview-link editor-workspace__preview-link--secondary"
                target="_blank"
              >
                Open full preview
              </Link>
              {website.status === "PUBLISHED" && (
                <Link
                  href={siteUrl}
                  className="editor-workspace__preview-link"
                  target="_blank"
                >
                  Open site
                </Link>
              )}
              <DeleteWebsiteButton
                website={{ id: website.id, title: website.title }}
                className="editor-workspace__preview-link editor-workspace__preview-link--danger"
              />

            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
