"use client";

import { useRef, useState } from "react";
import { finalPhotograph as defaultFinalPhotograph } from "@/app/lib/content";
import { useEditor } from "../../../editor-context";
import { saveFinalPhotograph } from "../content-actions";
import PhotoManager from "../PhotoManager";
import EditorField from "./EditorField";

const FINAL_LINE_1_MAX = 24;
const FINAL_LINE_2_MAX = 46;

function getObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function getTextError({ line1, line2 }) {
  if (
    !line1 ||
    !line2 ||
    line1.length > FINAL_LINE_1_MAX ||
    line2.length > FINAL_LINE_2_MAX
  ) {
    return `The first line needs 1 to ${FINAL_LINE_1_MAX} characters and the second 1 to ${FINAL_LINE_2_MAX}.`;
  }
  return null;
}

export default function FinalPhotographFields({ websiteId, initialFinalPhoto }) {
  const { save } = useEditor();
  const initial = { ...defaultFinalPhotograph, ...getObject(initialFinalPhoto) };

  const [finalPhoto, setFinalPhoto] = useState(initial);
  const [error, setError] = useState("");
  const lastSavedRef = useRef(
    JSON.stringify({
      line1: (initial.line1 ?? "").trim(),
      line2: (initial.line2 ?? "").trim(),
      imageAssetId: initial.imageAssetId ?? null,
    }),
  );

  function getTrimmedText() {
    return {
      line1: (finalPhoto.line1 ?? "").trim(),
      line2: (finalPhoto.line2 ?? "").trim(),
    };
  }

  function handleBlur() {
    const text = getTrimmedText();
    const validationError = getTextError(text);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    const content = { ...text, imageAssetId: finalPhoto.imageAssetId ?? null };
    setFinalPhoto((current) => ({ ...current, ...text }));

    const snapshot = JSON.stringify(content);
    if (lastSavedRef.current === snapshot) return;

    save("final-photograph", () => saveFinalPhotograph(websiteId, content)).then(
      (result) => {
        if (!result?.error) lastSavedRef.current = snapshot;
      },
    );
  }

  // PhotoManager expects a rejection when the selection fails.
  async function handleSelectAsset(imageAssetId) {
    const text = getTrimmedText();
    if (getTextError(text)) {
      throw new Error("Fill in both lines of text before choosing a photo.");
    }

    const content = { ...text, imageAssetId };
    const result = await save("final-photograph", () =>
      saveFinalPhotograph(websiteId, content),
    );

    if (result?.error) throw new Error(result.error);

    lastSavedRef.current = JSON.stringify(content);
    setFinalPhoto((current) => ({ ...current, imageAssetId }));
  }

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
          setError("");
        }}
        onBlur={handleBlur}
      />
      <EditorField
        id="final-photograph-line2"
        label="Second line"
        value={finalPhoto.line2 ?? ""}
        maxLength={FINAL_LINE_2_MAX}
        placeholder="We love you more than words can say."
        onChange={(value) => {
          setFinalPhoto((current) => ({ ...current, line2: value }));
          setError("");
        }}
        onBlur={handleBlur}
      />
      {error && (
        <p className="section-editor__error" role="alert">
          {error}
        </p>
      )}
      <PhotoManager
        websiteId={websiteId}
        sectionId="final-photograph"
        selectedAssetId={finalPhoto.imageAssetId ?? null}
        onSelectAsset={handleSelectAsset}
        allowMultiple={false}
      />
    </>
  );
}
