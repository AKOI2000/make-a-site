"use client";

import { useState } from "react";
import { getTemplateById } from "@/lib/templates/registry";
import TemplateSelection from "@/app/(dashboard)/dashboard/create/sections/TemplateSelection/TemplateSelection";
import SiteDetailsForm from "./SiteDetailsForm";

export default function WebsiteSettingsGroup({
  websiteId,
  title,
  slug,
  recipientName,
  templateId,
  isPublished,
  savingKeys,
  onTemplateChange,
  onDetailsSaved,
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);

  const currentTemplate = getTemplateById(templateId);
  const detailsSummary = savingKeys.has("details") ? "Saving…" : `/${slug}`;
  const templateSummary = savingKeys.has("template")
    ? "Saving…"
    : currentTemplate?.name ?? "";

  return (
    <div className="section-editor__group">
      <div className="section-editor__intro">
        <h2 className="section-editor__heading">Website</h2>
        <p className="section-editor__hint">
          Change your details or template at any time. Your photos, letter and
          guestbook stay as they are.
        </p>
      </div>

      <div className="section-editor__list">
        <div className="section-block" data-open={detailsOpen}>
          <div className="section-block__header">
            <button
              type="button"
              className="section-block__toggle"
              aria-expanded={detailsOpen}
              aria-controls="section-panel-details"
              onClick={() => setDetailsOpen((open) => !open)}
            >
              <svg
                className="section-block__chevron"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path d="M6 3.5L10.5 8 6 12.5" />
              </svg>
              <span className="section-block__label">Details</span>
              <span className="section-block__summary">{detailsSummary}</span>
            </button>
          </div>

          <div
            id="section-panel-details"
            className="section-block__body"
            hidden={!detailsOpen}
          >
            <SiteDetailsForm
              websiteId={websiteId}
              initialRecipientName={recipientName}
              initialTitle={title ?? ""}
              initialSlug={slug}
              isPublished={isPublished}
              onSaved={onDetailsSaved}
            />
          </div>
        </div>

        <div className="section-block" data-open={templateOpen}>
          <div className="section-block__header">
            <button
              type="button"
              className="section-block__toggle"
              aria-expanded={templateOpen}
              aria-controls="section-panel-template"
              onClick={() => setTemplateOpen((open) => !open)}
            >
              <svg
                className="section-block__chevron"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path d="M6 3.5L10.5 8 6 12.5" />
              </svg>
              <span className="section-block__label">Template</span>
              {templateSummary && (
                <span className="section-block__summary">{templateSummary}</span>
              )}
            </button>
          </div>

          <div
            id="section-panel-template"
            className="section-block__body section-block__body--template"
            hidden={!templateOpen}
          >
            <TemplateSelection
              selectedTemplate={templateId}
              onSelect={onTemplateChange}
              hideLegend
            />
          </div>
        </div>
      </div>
    </div>
  );
}
