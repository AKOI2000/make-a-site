"use client";

import { useRef, useState } from "react";
import { envelope as defaultEnvelope } from "@/app/lib/content";
import { useEditor } from "../../../editor-context";
import { saveEnvelope } from "../content-actions";
import EditorField from "./EditorField";

const MAX_TEXT = 800;

export default function EnvelopeSectionFields({ websiteId, initialParagraphs }) {
  const { save } = useEditor();
  const [paragraphs, setParagraphs] = useState(() =>
    Array.isArray(initialParagraphs) && initialParagraphs.length === 2
      ? [...initialParagraphs]
      : [...defaultEnvelope.paragraphs],
  );
  const [error, setError] = useState("");
  const lastSavedRef = useRef(
    JSON.stringify({
      paragraphs:
        Array.isArray(initialParagraphs) && initialParagraphs.length === 2
          ? initialParagraphs.map((p) => p.trim())
          : null,
    }),
  );

  function handleBlur() {
    const trimmed = paragraphs.map((paragraph) => paragraph.trim());

    if (trimmed.some((paragraph) => !paragraph || paragraph.length > MAX_TEXT)) {
      setError(`Each paragraph needs 1 to ${MAX_TEXT} characters.`);
      return;
    }

    setError("");
    setParagraphs(trimmed);

    const payload = { paragraphs: trimmed };
    const snapshot = JSON.stringify(payload);
    if (lastSavedRef.current === snapshot) return;

    save("envelope", () => saveEnvelope(websiteId, payload)).then((result) => {
      if (!result?.error) lastSavedRef.current = snapshot;
    });
  }

  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <EditorField
          key={index}
          id={`letter-paragraph-${index + 1}`}
          label={`Paragraph ${index + 1}`}
          value={paragraph}
          multiline
          rows={5}
          maxLength={MAX_TEXT}
          onChange={(value) => {
            setParagraphs((current) =>
              current.map((item, i) => (i === index ? value : item)),
            );
            setError("");
          }}
          onBlur={handleBlur}
        />
      ))}
      {error && (
        <p className="section-editor__error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
