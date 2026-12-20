"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_URL } from "@/lib/site";
import { getSlugError, SLUG_MAX_LENGTH } from "@/lib/slugs";
import { useEditor } from "../../../editor-context";
import {
  checkSlugAvailabilityForWebsite,
  saveWebsiteDetails,
} from "../details-actions";

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");
const CHECK_DELAY = 400;

function formatSlug(value, { keepTrailingHyphen = false } = {}) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "");

  return keepTrailingHyphen ? slug : slug.replace(/-+$/, "");
}

function isTypingHyphen(slug) {
  return slug.endsWith("-");
}

export default function SiteDetailsForm({
  websiteId,
  initialRecipientName = "",
  initialTitle = "",
  initialSlug = "",
  isPublished = false,
  onSaved,
}) {
  const { save, savingKeys } = useEditor();

  const [savedValues, setSavedValues] = useState({
    recipientName: initialRecipientName,
    title: initialTitle,
    slug: initialSlug,
  });
  const [recipientName, setRecipientName] = useState(initialRecipientName);
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState(initialSlug);
  const [error, setError] = useState("");

  // Address check: { state: "idle" | "checking" | "available" | "taken", message?, suggestion? }
  const [check, setCheck] = useState({ state: "idle" });
  const checkTimer = useRef(null);
  const latestSlug = useRef(initialSlug);

  useEffect(() => () => clearTimeout(checkTimer.current), []);

  const isSaving = savingKeys.has("details");
  const normalizedSlug = formatSlug(slug);
  const slugError =
    slug && !isTypingHyphen(slug) ? getSlugError(slug) : null;

  const isDirty =
    recipientName.trim() !== savedValues.recipientName.trim() ||
    title.trim() !== savedValues.title.trim() ||
    normalizedSlug !== savedValues.slug;

  function updateSlug(nextSlug) {
    setSlug(nextSlug);
    latestSlug.current = nextSlug;
    clearTimeout(checkTimer.current);
    setError("");

    if (
      !nextSlug ||
      isTypingHyphen(nextSlug) ||
      getSlugError(nextSlug) ||
      nextSlug === savedValues.slug
    ) {
      setCheck({ state: "idle" });
      return;
    }

    setCheck({ state: "checking" });
    checkTimer.current = setTimeout(async () => {
      try {
        const result = await checkSlugAvailabilityForWebsite(
          nextSlug,
          websiteId,
        );
        if (latestSlug.current !== nextSlug) return;

        if (result?.available) {
          setCheck({ state: "available" });
        } else if (result?.message) {
          setCheck({
            state: "taken",
            message: result.message,
            suggestion: result.suggestion,
          });
        } else {
          setCheck({ state: "idle" });
        }
      } catch {
        if (latestSlug.current === nextSlug) setCheck({ state: "idle" });
      }
    }, CHECK_DELAY);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSaving || !isDirty) return;

    const cleanRecipient = recipientName.trim();
    const cleanTitle = title.trim();
    const cleanSlug = formatSlug(slug);

    if (!cleanRecipient || cleanRecipient.length > 80) {
      setError("Enter a name (1 to 80 characters).");
      return;
    }

    if (!cleanTitle || cleanTitle.length > 100) {
      setError("Enter a title (1 to 100 characters).");
      return;
    }

    const validationError = getSlugError(cleanSlug);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (check.state === "taken") {
      setError(check.message || "That website address is already taken.");
      return;
    }

    setError("");
    setRecipientName(cleanRecipient);
    setTitle(cleanTitle);
    setSlug(cleanSlug);

    const result = await save("details", () =>
      saveWebsiteDetails(websiteId, {
        recipientName: cleanRecipient,
        title: cleanTitle,
        slug: cleanSlug,
      }),
    );

    if (result?.error) {
      setError(result.error);
      return;
    }

    if (result?.success) {
      setSavedValues({
        recipientName: result.recipientName,
        title: result.title,
        slug: result.slug,
      });
      setCheck({ state: "idle" });
      onSaved?.(result);
    }
  }

  let slugHint = "Letters, numbers and hyphens only.";
  let slugHintTone = "";

  if (slugError) {
    slugHint = slugError;
    slugHintTone = "error";
  } else if (check.state === "checking") {
    slugHint = "Checking…";
  } else if (check.state === "available") {
    slugHint = `${slug} is available`;
    slugHintTone = "success";
  } else if (check.state === "taken") {
    slugHint = check.message;
    slugHintTone = "error";
  } else if (isPublished && normalizedSlug && normalizedSlug !== savedValues.slug) {
    slugHint = "Changing this will update your live link; old shared links will stop working.";
  }

  const isSlugBlocked =
    Boolean(slugError) || check.state === "taken" || check.state === "checking";

  return (
    <form className="site-details" onSubmit={handleSubmit}>
      <div className="section-editor__field">
        <label className="section-editor__label" htmlFor="details-recipient">
          Who is it for?
        </label>
        <input
          id="details-recipient"
          type="text"
          className="section-editor__control"
          placeholder="Their first name"
          autoComplete="off"
          maxLength={80}
          value={recipientName}
          disabled={isSaving}
          onChange={(event) => {
            setRecipientName(event.target.value);
            setError("");
          }}
        />
      </div>

      <div className="section-editor__field">
        <label className="section-editor__label" htmlFor="details-title">
          Title
        </label>
        <p className="section-editor__hint">
          Shown at the top of the dashboard and in link previews.
        </p>
        <input
          id="details-title"
          type="text"
          className="section-editor__control"
          placeholder="Their birthday website"
          autoComplete="off"
          maxLength={100}
          value={title}
          disabled={isSaving}
          onChange={(event) => {
            setTitle(event.target.value);
            setError("");
          }}
        />
      </div>

      <div className="section-editor__field">
        <label className="section-editor__label" htmlFor="details-slug">
          Address
        </label>
        <div
          className="section-editor__url"
          data-invalid={Boolean(slugError || check.state === "taken")}
        >
          <span className="section-editor__url-host">{SITE_HOST}/</span>
          <input
            id="details-slug"
            type="text"
            className="section-editor__url-input"
            placeholder="their-name"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={SLUG_MAX_LENGTH}
            value={slug}
            disabled={isSaving}
            aria-invalid={Boolean(slugError || check.state === "taken")}
            aria-describedby="details-slug-hint"
            onChange={(event) =>
              updateSlug(
                formatSlug(event.target.value, { keepTrailingHyphen: true }),
              )
            }
            onBlur={() => {
              if (isTypingHyphen(slug)) updateSlug(formatSlug(slug));
            }}
          />
        </div>

        <p
          id="details-slug-hint"
          className={`section-editor__hint ${slugHintTone ? `section-editor__hint--${slugHintTone}` : ""}`}
          aria-live="polite"
        >
          {slugHint}
          {check.state === "taken" && check.suggestion && (
            <>
              {" "}
              <button
                type="button"
                className="section-editor__suggestion"
                onClick={() => updateSlug(check.suggestion)}
              >
                Use {check.suggestion}
              </button>
            </>
          )}
        </p>
      </div>

      {error && (
        <p className="section-editor__error" role="alert">
          {error}
        </p>
      )}

      <div className="section-editor__actions">
        <button
          type="submit"
          className="section-editor__button section-editor__button--primary"
          disabled={!isDirty || isSlugBlocked || isSaving}
        >
          {isSaving ? "Saving…" : "Save details"}
        </button>
      </div>
    </form>
  );
}
