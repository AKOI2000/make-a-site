"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { assetsQueryOptions } from "./asset-query";

import {
  envelope as defaultEnvelope,
  finalPhotograph as defaultFinalPhotograph,
} from "@/app/lib/content";
import { SITE_URL } from "@/lib/site";
import { getTemplateById } from "@/lib/templates/registry";
import CopyLinkButton from "@/app/(dashboard)/dashboard/components/CopyLinkButton/CopyLinkButton";
import TemplateSelection from "@/app/(dashboard)/dashboard/create/sections/TemplateSelection/TemplateSelection";

import { useEditor } from "../../editor-context";
import { saveWebsiteSections } from "./section-actions";
import { saveWebsiteTemplate } from "./template-actions";
import {
  saveIntroduction,
  saveEnvelope,
  saveGuestbookEmail,
  saveFinalPhotograph,
} from "./content-actions";

import PhotoManager from "./PhotoManager";
import GuestbookSettings from "./components/GuestbookSettings";
import SiteDetailsForm from "./components/SiteDetailsForm";

import "./SectionControls.scss";

const MAX_TEXT = 800;
const FINAL_LINE_1_MAX = 24;
const FINAL_LINE_2_MAX = 46;

function getObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export default function SectionControls({
  websiteId,
  title,
  slug,
  initialTemplateId,
  initialSections,
  initialContent,
  initialGuestbookEmail = "",
  initialGuestbook = null,
  isPublished = false,
  onDetailsSaved,
}) {
  const { save, savingKeys } = useEditor();

  const [templateId, setTemplateId] = useState(initialTemplateId);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [sections, setSections] = useState(() =>
    [...initialSections].sort((a, b) => a.order - b.order),
  );
  const [openIds, setOpenIds] = useState(() => new Set(["intro"]));
  const [fieldErrors, setFieldErrors] = useState({});
  const blockRefs = useRef(new Map());
  const [guestbook, setGuestbook] = useState(initialGuestbook);

  // Reads the photo list PhotoManager loads, for the block summary.
  const memoriesQuery = useQuery(assetsQueryOptions(websiteId, "memories"));

  const [introMessage, setIntroMessage] = useState(initialContent?.intro?.message ?? "");
  const [guestbookEmail, setGuestbookEmail] = useState(initialGuestbookEmail);
  const [letterParagraphs, setLetterParagraphs] = useState(() => {
    const saved = initialContent?.envelope?.paragraphs;
    return Array.isArray(saved) && saved.length === 2
      ? [...saved]
      : [...defaultEnvelope.paragraphs];
  });
  const [finalPhoto, setFinalPhoto] = useState(() => ({
    ...defaultFinalPhotograph,
    ...getObject(initialContent?.finalPhotograph),
  }));

  // What the server last confirmed for each field, so leaving a field
  // without changing it does not save (or reload the preview).
  const [lastSaved] = useState(() => {
    const final = { ...defaultFinalPhotograph, ...getObject(initialContent?.finalPhotograph) };
    const paragraphs = initialContent?.envelope?.paragraphs;

    return new Map([
      ["intro", JSON.stringify((initialContent?.intro?.message ?? "").trim())],
      ["envelope", JSON.stringify({ paragraphs: Array.isArray(paragraphs) && paragraphs.length === 2 ? paragraphs.map((p) => p.trim()) : null })],
      ["final-photograph", JSON.stringify({ line1: (final.line1 ?? "").trim(), line2: (final.line2 ?? "").trim(), imageAssetId: final.imageAssetId ?? null })],
      ["guestbook-email", JSON.stringify(initialGuestbookEmail.trim())],
    ]);
  });

  function saveIfChanged(key, value, task, options) {
    const snapshot = JSON.stringify(value);
    if (lastSaved.get(key) === snapshot) return;

    save(key, task, options).then((result) => {
      if (!result?.error) lastSaved.set(key, snapshot);
    });
  }

  function setFieldError(key, message) {
    setFieldErrors((current) => ({ ...current, [key]: message }));
  }

  function clearFieldError(key) {
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function toggleOpen(sectionId) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  }

  // ----- Template switching -----

  function handleTemplateChange(nextTemplateId) {
    if (nextTemplateId === templateId) return;

    const nextTemplate = getTemplateById(nextTemplateId);
    if (!nextTemplate) return;

    const previousTemplateId = templateId;
    const previousSections = sections;
    const labelById = new Map(
      (nextTemplate.defaultSections ?? []).map((section) => [section.id, section.label]),
    );

    setTemplateId(nextTemplateId);
    setSections((current) =>
      current.map((section) => ({
        ...section,
        label: labelById.get(section.id) ?? section.label,
      })),
    );

    save("template", () => saveWebsiteTemplate(websiteId, nextTemplateId)).then(
      (result) => {
        if (result?.error) {
          setTemplateId(previousTemplateId);
          setSections(previousSections);
        } else if (Array.isArray(result?.sections)) {
          setSections(result.sections);
        }
      },
    );
  }

  // ----- Sections: visibility and order -----

  function saveSections(nextSections) {
    setSections(nextSections);
    save("sections", () => saveWebsiteSections(websiteId, nextSections));
  }

  function toggleVisibility(sectionId) {
    saveSections(
      sections.map((section) =>
        section.id === sectionId ? { ...section, visible: !section.visible } : section,
      ),
    );
  }

  function moveSection(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;

    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    const movedId = next[target].id;

    saveSections(next.map((section, order) => ({ ...section, order })));

    // A short highlight shows which block moved.
    requestAnimationFrame(() => {
      const node = blockRefs.current.get(movedId);
      if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const styles = getComputedStyle(node);
      node.animate(
        [
          { backgroundColor: styles.getPropertyValue("--dash-candle-tint").trim() },
          { backgroundColor: styles.backgroundColor },
        ],
        { duration: 600, easing: "ease-out" },
      );
    });
  }

  // ----- Content fields (saved when you leave a field) -----

  function handleIntroductionBlur() {
    const message = introMessage.trim();

    if (!message || message.length > MAX_TEXT) {
      setFieldError("intro", `Write 1 to ${MAX_TEXT} characters.`);
      return;
    }

    clearFieldError("intro");
    setIntroMessage(message);
    saveIfChanged("intro", message, () => saveIntroduction(websiteId, message));
  }

  function handleLetterBlur() {
    const paragraphs = letterParagraphs.map((paragraph) => paragraph.trim());

    if (paragraphs.some((paragraph) => !paragraph || paragraph.length > MAX_TEXT)) {
      setFieldError("envelope", `Each paragraph needs 1 to ${MAX_TEXT} characters.`);
      return;
    }

    clearFieldError("envelope");
    setLetterParagraphs(paragraphs);
    saveIfChanged("envelope", { paragraphs }, () => saveEnvelope(websiteId, { paragraphs }));
  }

  function getFinalPhotoText() {
    return {
      line1: finalPhoto.line1.trim(),
      line2: finalPhoto.line2.trim(),
    };
  }

  function finalPhotoTextError({ line1, line2 }) {
    if (!line1 || !line2 || line1.length > FINAL_LINE_1_MAX || line2.length > FINAL_LINE_2_MAX) {
      return `The first line needs 1 to ${FINAL_LINE_1_MAX} characters and the second 1 to ${FINAL_LINE_2_MAX}.`;
    }
    return null;
  }

  function handleFinalPhotographBlur() {
    const text = getFinalPhotoText();
    const error = finalPhotoTextError(text);

    if (error) {
      setFieldError("final-photograph", error);
      return;
    }

    clearFieldError("final-photograph");
    const content = { ...text, imageAssetId: finalPhoto.imageAssetId ?? null };
    setFinalPhoto((current) => ({ ...current, ...text }));
    saveIfChanged("final-photograph", content, () => saveFinalPhotograph(websiteId, content));
  }

  // PhotoManager expects a rejection when the selection fails.
  async function handleFinalPhotographSelect(imageAssetId) {
    const text = getFinalPhotoText();
    const error = finalPhotoTextError(text);

    if (error) {
      throw new Error("Fill in both lines of text before choosing a photo.");
    }

    const result = await save("final-photograph", () =>
      saveFinalPhotograph(websiteId, { ...text, imageAssetId }),
    );

    if (result?.error) throw new Error(result.error);

    lastSaved.set("final-photograph", JSON.stringify({ ...text, imageAssetId }));
    setFinalPhoto((current) => ({ ...current, imageAssetId }));
  }

  function handleGuestbookEmailBlur() {
    const email = guestbookEmail.trim();

    if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      setFieldError("guestbook-email", "Enter a valid email address, or leave it blank.");
      return;
    }

    clearFieldError("guestbook-email");
    setGuestbookEmail(email);
    saveIfChanged("guestbook-email", email, () => saveGuestbookEmail(websiteId, email), {
      refreshPreview: false,
    });
  }

  // ----- What each section's block contains -----

  function renderSectionBody(sectionId) {
    switch (sectionId) {
      case "intro":
        return (
          <EditorField
            id="introduction-message"
            label="Message"
            hint="The first words they read."
            value={introMessage}
            multiline
            rows={6}
            maxLength={MAX_TEXT}
            error={fieldErrors.intro}
            onChange={(value) => {
              setIntroMessage(value);
              clearFieldError("intro");
            }}
            onBlur={handleIntroductionBlur}
          />
        );

      case "memories":
        return <PhotoManager websiteId={websiteId} sectionId="memories" />;

      case "wishes": {
        const guestbookUrl = `${SITE_URL}/${slug}/guestbook`;

        return (
          <>
            <GuestbookSettings
              websiteId={websiteId}
              initialGuestbook={initialGuestbook}
              onChange={setGuestbook}
            />

            {isPublished && (
              <div className="section-editor__share">
                <p className="section-editor__label">Guestbook link</p>
                <p className="section-editor__hint">
                  Send it to friends so they can leave a wish.
                </p>
                <div className="section-editor__share-row">
                  <a href={`/${slug}/guestbook`} target="_blank" rel="noopener noreferrer">
                    {guestbookUrl.replace(/^https?:\/\//, "")}
                  </a>
                  <CopyLinkButton url={guestbookUrl} />
                </div>
              </div>
            )}

            <EditorField
              id="guestbook-email"
              type="email"
              label="Send extra wishes to"
              hint="When the guestbook is full, new wishes are emailed here. Leave it blank to use your account email."
              value={guestbookEmail}
              maxLength={254}
              placeholder="name@example.com"
              error={fieldErrors["guestbook-email"]}
              onChange={(value) => {
                setGuestbookEmail(value);
                clearFieldError("guestbook-email");
              }}
              onBlur={handleGuestbookEmailBlur}
            />
          </>
        );
      }

      case "envelope":
        return (
          <>
            {letterParagraphs.map((paragraph, index) => (
              <EditorField
                key={index}
                id={`letter-paragraph-${index + 1}`}
                label={`Paragraph ${index + 1}`}
                value={paragraph}
                multiline
                rows={5}
                maxLength={MAX_TEXT}
                onChange={(value) => {
                  setLetterParagraphs((current) =>
                    current.map((item, i) => (i === index ? value : item)),
                  );
                  clearFieldError("envelope");
                }}
                onBlur={handleLetterBlur}
              />
            ))}
            {fieldErrors.envelope && (
              <p className="section-editor__error" role="alert">
                {fieldErrors.envelope}
              </p>
            )}
          </>
        );

      case "final-photograph":
        return (
          <>
            <EditorField
              id="final-photograph-line1"
              label="First line"
              value={finalPhoto.line1 ?? ""}
              maxLength={FINAL_LINE_1_MAX}
              placeholder="Happy Birthday"
              onChange={(value) => {
                setFinalPhoto((current) => ({ ...current, line1: value }));
                clearFieldError("final-photograph");
              }}
              onBlur={handleFinalPhotographBlur}
            />
            <EditorField
              id="final-photograph-line2"
              label="Second line"
              value={finalPhoto.line2 ?? ""}
              maxLength={FINAL_LINE_2_MAX}
              placeholder="We love you more than words can say."
              onChange={(value) => {
                setFinalPhoto((current) => ({ ...current, line2: value }));
                clearFieldError("final-photograph");
              }}
              onBlur={handleFinalPhotographBlur}
            />
            {fieldErrors["final-photograph"] && (
              <p className="section-editor__error" role="alert">
                {fieldErrors["final-photograph"]}
              </p>
            )}
            <PhotoManager
              websiteId={websiteId}
              sectionId="final-photograph"
              selectedAssetId={finalPhoto.imageAssetId ?? null}
              onSelectAsset={handleFinalPhotographSelect}
              allowMultiple={false}
            />
          </>
        );

      default:
        return (
          <p className="section-editor__hint">
            Nothing to edit here. You can hide it or move it.
          </p>
        );
    }
  }

  function getSummary(section) {
    if (!section.visible) return "Hidden";
    if (savingKeys.has(section.id) || (section.id === "wishes" && savingKeys.has("guestbook"))) {
      return "Saving…";
    }
    if (section.id === "memories" && memoriesQuery.data) {
      const count = memoriesQuery.data.length;
      return count === 1 ? "1 photo" : `${count} photos`;
    }
    if (section.id === "wishes" && guestbook) {
      return guestbook.status === "OPEN"
        ? `${guestbook.wishCount} of 20 wishes`
        : "Guestbook closed";
    }
    return "";
  }

  const currentTemplate = getTemplateById(templateId);
  const detailsSummary = savingKeys.has("details") ? "Saving…" : `/${slug}`;
  const templateSummary = savingKeys.has("template")
    ? "Saving…"
    : currentTemplate?.name ?? "";

  return (
    <div className="section-editor">
      <div className="section-editor__group">
        <div className="section-editor__intro">
          <h2 className="section-editor__heading">Website</h2>
          <p className="section-editor__hint">
            Change your details or template at any time. Your photos, letter and guestbook stay as they are.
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
                <svg className="section-block__chevron" viewBox="0 0 16 16" aria-hidden="true">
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
                initialRecipientName={initialContent?.recipientName ?? ""}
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
                <svg className="section-block__chevron" viewBox="0 0 16 16" aria-hidden="true">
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
                onSelect={handleTemplateChange}
                hideLegend
              />
            </div>
          </div>
        </div>
      </div>

      <div className="section-editor__group">
        <div className="section-editor__intro">
          <h2 className="section-editor__heading">Sections</h2>
          <p className="section-editor__hint">
            In the order they appear. Changes save when you leave a field.
          </p>
        </div>

        <ol className="section-editor__list">
        {sections.map((section, index) => {
          const isOpen = openIds.has(section.id);
          const panelId = `section-panel-${section.id}`;
          const summary = getSummary(section);

          return (
            <li
              key={section.id}
              className="section-block"
              data-open={isOpen}
              data-hidden={!section.visible}
              ref={(node) => {
                if (node) blockRefs.current.set(section.id, node);
                else blockRefs.current.delete(section.id);
              }}
            >
              <div className="section-block__header">
                <button
                  type="button"
                  className="section-block__toggle"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleOpen(section.id)}
                >
                  <svg className="section-block__chevron" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M6 3.5L10.5 8 6 12.5" />
                  </svg>
                  <span className="section-block__label">{section.label}</span>
                  {summary && <span className="section-block__summary">{summary}</span>}
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={section.visible}
                  aria-label={`Show ${section.label}`}
                  className="section-block__switch"
                  onClick={() => toggleVisibility(section.id)}
                >
                  <span className="section-block__switch-thumb" />
                </button>

                <div className="section-block__move">
                  <button
                    type="button"
                    aria-label={`Move ${section.label} up`}
                    aria-disabled={index === 0}
                    onClick={() => moveSection(index, -1)}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M8 12.5V3.5M4 7.5l4-4 4 4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${section.label} down`}
                    aria-disabled={index === sections.length - 1}
                    onClick={() => moveSection(index, 1)}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M8 3.5v9M4 8.5l4 4 4-4" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Kept mounted when closed, so photos load and nothing resets. */}
              <div id={panelId} className="section-block__body" hidden={!isOpen}>
                {renderSectionBody(section.id)}
              </div>
            </li>
          );
        })}
        </ol>
      </div>
    </div>
  );
}

function EditorField({
  id,
  label,
  hint,
  value,
  onChange,
  onBlur,
  multiline = false,
  rows = 3,
  maxLength,
  placeholder,
  type = "text",
  error,
}) {
  // The counter appears near the limit, not all the time.
  const showCount = maxLength && value.length >= maxLength * 0.8;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  const Control = multiline ? "textarea" : "input";

  return (
    <div className="section-editor__field">
      <label className="section-editor__label" htmlFor={id}>
        {label}
      </label>

      {hint && (
        <p id={`${id}-hint`} className="section-editor__hint">
          {hint}
        </p>
      )}

      <Control
        id={id}
        className="section-editor__control"
        {...(multiline ? { rows } : { type })}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />

      {(showCount || error) && (
        <div className="section-editor__field-foot">
          {error ? (
            <p id={`${id}-error`} className="section-editor__error" role="alert">
              {error}
            </p>
          ) : (
            <span />
          )}
          {showCount && (
            <span className="section-editor__count">
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
