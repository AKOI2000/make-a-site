"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTemplateById } from "@/lib/templates/registry";

import { useEditor } from "../../editor-context";
import { assetsQueryOptions } from "./asset-query";
import { saveWebsiteSections } from "./section-actions";
import { saveWebsiteTemplate } from "./template-actions";

import PhotoManager from "./PhotoManager";
import EnvelopeSectionFields from "./components/EnvelopeSectionFields";
import FinalPhotographFields from "./components/FinalPhotographFields";
import IntroSectionFields from "./components/IntroSectionFields";
import SectionBlock from "./components/SectionBlock";
import WebsiteSettingsGroup from "./components/WebsiteSettingsGroup";
import WishesSectionFields from "./components/WishesSectionFields";

import "./SectionControls.scss";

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
  const [sections, setSections] = useState(() =>
    [...initialSections].sort((a, b) => a.order - b.order),
  );
  const [openIds, setOpenIds] = useState(() => new Set(["intro"]));
  const [guestbook, setGuestbook] = useState(initialGuestbook);
  const blockRefs = useRef(new Map());

  // Reads the photo list PhotoManager loads, for the Memories block summary.
  const memoriesQuery = useQuery(assetsQueryOptions(websiteId, "memories"));

  function toggleOpen(sectionId) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  }

  function handleTemplateChange(nextTemplateId) {
    if (nextTemplateId === templateId) return;

    const nextTemplate = getTemplateById(nextTemplateId);
    if (!nextTemplate) return;

    const previousTemplateId = templateId;
    const previousSections = sections;
    const labelById = new Map(
      (nextTemplate.defaultSections ?? []).map((section) => [
        section.id,
        section.label,
      ]),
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

  function saveSections(nextSections) {
    setSections(nextSections);
    save("sections", () => saveWebsiteSections(websiteId, nextSections));
  }

  function toggleVisibility(sectionId) {
    saveSections(
      sections.map((section) =>
        section.id === sectionId
          ? { ...section, visible: !section.visible }
          : section,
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
      if (
        !node ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const styles = getComputedStyle(node);
      node.animate(
        [
          {
            backgroundColor: styles
              .getPropertyValue("--dash-candle-tint")
              .trim(),
          },
          { backgroundColor: styles.backgroundColor },
        ],
        { duration: 600, easing: "ease-out" },
      );
    });
  }

  function renderSectionBody(sectionId) {
    switch (sectionId) {
      case "intro":
        return (
          <IntroSectionFields
            websiteId={websiteId}
            initialMessage={initialContent?.intro?.message ?? ""}
          />
        );

      case "memories":
        return <PhotoManager websiteId={websiteId} sectionId="memories" />;

      case "wishes":
        return (
          <WishesSectionFields
            websiteId={websiteId}
            slug={slug}
            isPublished={isPublished}
            initialGuestbook={initialGuestbook}
            initialGuestbookEmail={initialGuestbookEmail}
            onGuestbookChange={setGuestbook}
          />
        );

      case "envelope":
        return (
          <EnvelopeSectionFields
            websiteId={websiteId}
            initialParagraphs={initialContent?.envelope?.paragraphs}
          />
        );

      case "final-photograph":
        return (
          <FinalPhotographFields
            websiteId={websiteId}
            initialFinalPhoto={initialContent?.finalPhotograph}
          />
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
    if (
      savingKeys.has(section.id) ||
      (section.id === "wishes" && savingKeys.has("guestbook"))
    ) {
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

  return (
    <div className="section-editor">
      <WebsiteSettingsGroup
        websiteId={websiteId}
        title={title}
        slug={slug}
        recipientName={initialContent?.recipientName ?? ""}
        templateId={templateId}
        isPublished={isPublished}
        savingKeys={savingKeys}
        onTemplateChange={handleTemplateChange}
        onDetailsSaved={onDetailsSaved}
      />

      <div className="section-editor__group">
        <div className="section-editor__intro">
          <h2 className="section-editor__heading">Sections</h2>
          <p className="section-editor__hint">
            In the order they appear. Changes save when you leave a field.
          </p>
        </div>

        <ol className="section-editor__list">
          {sections.map((section, index) => (
            <SectionBlock
              key={section.id}
              section={section}
              index={index}
              total={sections.length}
              isOpen={openIds.has(section.id)}
              summary={getSummary(section)}
              blockRef={(node) => {
                if (node) blockRefs.current.set(section.id, node);
                else blockRefs.current.delete(section.id);
              }}
              onToggleOpen={() => toggleOpen(section.id)}
              onToggleVisibility={() => toggleVisibility(section.id)}
              onMove={(direction) => moveSection(index, direction)}
            >
              {renderSectionBody(section.id)}
            </SectionBlock>
          ))}
        </ol>
      </div>
    </div>
  );
}
