"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import TemplateSelection from "../TemplateSelection/TemplateSelection";
import "./CreateWorkForm.scss";
import {
  checkSlugAvailability,
  createWebsite,
} from "@/app/(dashboard)/dashboard/create/actions";
import { getSlugError, SLUG_MAX_LENGTH } from "@/lib/slugs";
import { DEFAULT_TEMPLATE_ID, getTemplateById } from "@/lib/templates/registry";
import { SITE_URL } from "@/lib/site";

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");
const CHECK_DELAY = 400;

// While typing (keepTrailingHyphen) a final "-" stays, so "amara-" can
// become "amara-30"; it is removed on blur and submit.
function createSlug(value, { keepTrailingHyphen = false } = {}) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "");

  return keepTrailingHyphen ? slug : slug.replace(/-+$/, "");
}

// The user is mid-way through typing a hyphenated address.
function isTypingHyphen(slug) {
  return slug.endsWith("-");
}

function suggestTitle(template, name) {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return template?.suggestTitle ? template.suggestTitle(trimmed) : trimmed;
}

export default function CreateWebsiteForm() {
  const router = useRouter();
  const [recipientName, setRecipientName] = useState("");
  const [title, setTitle] = useState("");
  const [titleEdited, setTitleEdited] = useState(false);
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [templateId, setTemplateId] = useState(DEFAULT_TEMPLATE_ID);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Address check: { state: "idle" | "checking" | "available" | "taken", message, suggestion }
  const [check, setCheck] = useState({ state: "idle" });
  const checkTimer = useRef(null);
  const latestSlug = useRef("");

  useEffect(() => () => clearTimeout(checkTimer.current), []);

  const template = getTemplateById(templateId);
  const slugError =
    slug && !isTypingHyphen(slug) ? getSlugError(slug) : null;

  function updateSlug(nextSlug) {
    setSlug(nextSlug);
    latestSlug.current = nextSlug;
    clearTimeout(checkTimer.current);

    // Format problems are shown straight away; only valid addresses go to
    // the server.
    if (!nextSlug || isTypingHyphen(nextSlug) || getSlugError(nextSlug)) {
      setCheck({ state: "idle" });
      return;
    }

    setCheck({ state: "checking" });
    checkTimer.current = setTimeout(async () => {
      try {
        const result = await checkSlugAvailability(nextSlug);

        // Ignore answers for an address the user has since changed.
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
        // The create action re-checks on submit.
        if (latestSlug.current === nextSlug) setCheck({ state: "idle" });
      }
    }, CHECK_DELAY);
  }

  function handleRecipientChange(event) {
    const value = event.target.value;

    setRecipientName(value);
    setError("");

    if (!slugEdited) updateSlug(createSlug(value));
    if (!titleEdited) setTitle(suggestTitle(template, value));
  }

  function handleTemplateChange(nextId) {
    setTemplateId(nextId);
    setError("");

    if (!titleEdited) {
      setTitle(suggestTitle(getTemplateById(nextId), recipientName));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting || slugError || check.state === "taken") return;

    if (!createSlug(slug)) {
      setError("Please enter a website address.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      formData.set("templateId", templateId);
      formData.set("slug", createSlug(slug));

      const result = await createWebsite(formData);

      if (result?.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }

      if (result?.redirectTo) {
        router.replace(result.redirectTo);
      }
    } catch {
      setError("Your website could not be created. Check your connection and try again.");
      setIsSubmitting(false);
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
  }

  const isBlocked = Boolean(slugError) || check.state === "taken";

  return (
    <form className="create-form" onSubmit={handleSubmit}>
      <fieldset className="create-form__fields" disabled={isSubmitting}>
        <div className="create-form__field">
          <label htmlFor="recipientName">Who is it for?</label>
          <input
            id="recipientName"
            name="recipientName"
            type="text"
            placeholder="Their first name"
            autoComplete="off"
            value={recipientName}
            onChange={handleRecipientChange}
            maxLength={80}
            required
          />
        </div>

        <div className="create-form__field">
          <label htmlFor="websiteTitle">Title</label>
          <input
            id="websiteTitle"
            name="websiteTitle"
            type="text"
            placeholder="Shown at the top of the site and in link previews"
            autoComplete="off"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setTitleEdited(true);
              setError("");
            }}
            maxLength={100}
            required
          />
        </div>

        <div className="create-form__field">
          <label htmlFor="websiteSlug">Address</label>
          <div className="create-form__url">
            <span className="create-form__url-host">{SITE_HOST}/</span>
            <input
              id="websiteSlug"
              name="slug"
              type="text"
              placeholder="their-name"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={slug}
              onChange={(event) => {
                setSlugEdited(true);
                setError("");
                updateSlug(
                  createSlug(event.target.value, { keepTrailingHyphen: true }),
                );
              }}
              onBlur={() => {
                if (isTypingHyphen(slug)) updateSlug(createSlug(slug));
              }}
              maxLength={SLUG_MAX_LENGTH}
              aria-invalid={isBlocked}
              aria-describedby="websiteSlug-hint"
              required
            />
          </div>

          <p
            id="websiteSlug-hint"
            className={`create-form__hint ${slugHintTone ? `create-form__hint--${slugHintTone}` : ""}`}
            aria-live="polite"
          >
            <span key={slugHint} className="create-form__hint-text">
              {slugHint}
            </span>
            {check.state === "taken" && check.suggestion && (
              <>
                {" "}
                <button
                  type="button"
                  className="create-form__suggestion"
                  onClick={() => {
                    setSlugEdited(true);
                    updateSlug(check.suggestion);
                  }}
                >
                  Use {check.suggestion}
                </button>
              </>
            )}
          </p>
        </div>

        <TemplateSelection
          selectedTemplate={templateId}
          onSelect={handleTemplateChange}
        />

        {error && (
          <p className="create-form__error" role="alert">
            {error}
          </p>
        )}

        <div className="create-form__footer">
          <button
            type="submit"
            className="create-form__submit"
            data-pending={isSubmitting}
            disabled={isBlocked}
          >
            <span className="create-form__submit-label">Create website</span>
            <span className="create-form__submit-label" aria-hidden="true">
              <span className="create-form__spinner" />
              Creating
            </span>
          </button>
        </div>
      </fieldset>

      <aside className="create-form__aside" aria-label="Link preview">
        <h2 className="create-form__aside-title">This is what they&apos;ll see</h2>
        <p className="create-form__aside-text">
          The preview that appears when you send the link.
        </p>

        <div className="share-card">
          <div className="share-card__image">
            {template?.previewImage && (
              <Image
                src={template.previewImage}
                alt=""
                fill
                sizes="36rem"
              />
            )}
          </div>
          <div className="share-card__body">
            <p className="share-card__title" data-empty={!title.trim()}>
              {title.trim() || "Your website's title"}
            </p>
            <p className="share-card__url">
              {SITE_HOST}/{slug || "their-name"}
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}
