"use client";

import { useRef, useState } from "react";
import { useEditor } from "../../../editor-context";
import { saveIntroduction } from "../content-actions";
import EditorField from "./EditorField";

const MAX_TEXT = 800;

export default function IntroSectionFields({ websiteId, initialMessage = "" }) {
  const { save } = useEditor();
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState("");
  const lastSavedRef = useRef(JSON.stringify(initialMessage.trim()));

  function handleBlur() {
    const trimmed = message.trim();

    if (!trimmed || trimmed.length > MAX_TEXT) {
      setError(`Write 1 to ${MAX_TEXT} characters.`);
      return;
    }

    setError("");
    setMessage(trimmed);

    const snapshot = JSON.stringify(trimmed);
    if (lastSavedRef.current === snapshot) return;

    save("intro", () => saveIntroduction(websiteId, trimmed)).then((result) => {
      if (!result?.error) lastSavedRef.current = snapshot;
    });
  }

  return (
    <EditorField
      id="introduction-message"
      label="Message"
      hint="The first words they read."
      value={message}
      multiline
      rows={6}
      maxLength={MAX_TEXT}
      error={error}
      onChange={(value) => {
        setMessage(value);
        setError("");
      }}
      onBlur={handleBlur}
    />
  );
}
