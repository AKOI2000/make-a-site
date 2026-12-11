"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TemplateSelection from "../TemplateSelection/TemplateSelection";
import "./CreateWorkForm.scss";
import { createWebsite } from "@/app/(dashboard)/dashboard/create/actions";
import { isReservedSlug, SLUG_MAX_LENGTH } from "@/lib/slugs";
import { DEFAULT_TEMPLATE_ID } from "@/lib/templates/registry";

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CreateWebsiteForm() {
  const router = useRouter();
  const [recipientName, setRecipientName] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [templateId, setTemplateId] = useState(DEFAULT_TEMPLATE_ID);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slugIsReserved = isReservedSlug(slug);

  function handleRecipientChange(event) {
    const value = event.target.value;

    setRecipientName(value);
    setError("");

    if (!slugEdited) {
      setSlug(createSlug(value));
    }

    setTitle((current) => {
      if (!current || current === `${recipientName}'s Birthday Website`) {
        return value.trim() ? `${value.trim()}'s Birthday Website` : "";
      }

      return current;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting || slugIsReserved) return;

    setError("");
    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      formData.set("templateId", templateId);

      const result = await createWebsite(formData);

      if (result?.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }

      if (result?.redirectTo) {
        router.replace(result.redirectTo);
      }
    } catch (error) {
      setError(
        error.message || "Something went wrong. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form className="create-form" onSubmit={handleSubmit}>
      <div className="create-form__field">
        <label htmlFor="recipientName">Who is this gift for?</label>

        <input
          id="recipientName"
          name="recipientName"
          type="text"
          placeholder="e.g. Alausa"
          value={recipientName}
          onChange={handleRecipientChange}
          maxLength={80}
          required
        />
      </div>

      <div className="create-form__field">
        <label htmlFor="websiteTitle">Website title</label>

        <input
          id="websiteTitle"
          name="websiteTitle"
          type="text"
          placeholder="e.g. Alausa's Birthday Website"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setError("");
          }}
          maxLength={100}
          required
        />
      </div>

      <div className="create-form__field">
        <label htmlFor="websiteSlug">Website address</label>

        <div className="create-form__url">
          <span>your-domain.com/</span>

          <input
            id="websiteSlug"
            name="slug"
            type="text"
            placeholder="alausa"
            value={slug}
            onChange={(event) => {
              setSlugEdited(true);
              setSlug(createSlug(event.target.value));
              setError("");
            }}
            maxLength={SLUG_MAX_LENGTH}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            aria-invalid={slugIsReserved}
            aria-describedby="websiteSlug-hint"
            required
          />
        </div>

        <p
          id="websiteSlug-hint"
          className="create-form__hint"
          role={slugIsReserved ? "alert" : undefined}
        >
          {slugIsReserved
            ? `"${slug}" is reserved. Please choose another address.`
            : "You can edit the address before creating your website."}
        </p>
      </div>

      <TemplateSelection
        selectedTemplate={templateId}
        onSelect={(value) => {
          setTemplateId(value);
          setError("");
        }}
      />

      {error && (
        <p className="create-form__error" role="alert">
          {error}
        </p>
      )}

      <footer className="create-form__footer">
        <p>Your website will start as a private draft.</p>

        <button type="submit" disabled={isSubmitting || slugIsReserved}>
          {isSubmitting ? "Creating..." : "Continue"}
        </button>
      </footer>
    </form>
  );
}