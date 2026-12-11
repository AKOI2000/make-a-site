"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DeleteWebsiteModal from "@/app/components/modals/DeleteWebsiteModal/DeleteWebsiteModal";

export default function DeleteWebsiteButton({ website, className }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  function handleClose() {
    if (isDeleting) return;

    setIsOpen(false);
    setError("");
  }

  async function handleConfirm() {
    if (isDeleting) return;

    setIsDeleting(true);
    setError("");

    try {
      const response = await fetch(
        `/api/websites/${encodeURIComponent(website.id)}`,
        { method: "DELETE" },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "The website could not be deleted.");
      }

      // This editor page no longer exists, so leave it.
      router.replace("/dashboard/sites");
      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError.message || "Something went wrong. Please try again.",
      );
      setIsDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => setIsOpen(true)}
      >
        Delete website
      </button>

      <DeleteWebsiteModal
        website={isOpen ? website : null}
        isDeleting={isDeleting}
        error={error}
        onClose={handleClose}
        onConfirm={handleConfirm}
      />
    </>
  );
}
