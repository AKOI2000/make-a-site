"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function usePhotoMutations({
  websiteId,
  sectionId,
  queryKey,
  onSuccessMessage,
  onErrorMessage,
  onMutated,
}) {
  const queryClient = useQueryClient();
  const [savingAssetId, setSavingAssetId] = useState(null);
  const [replacingAssetId, setReplacingAssetId] = useState(null);
  const [deletingAssetId, setDeletingAssetId] = useState(null);

  const encodedWebsiteId = encodeURIComponent(websiteId ?? "");
  const encodedSectionId = encodeURIComponent(sectionId);

  function getAssetEndpoint(assetId) {
    return (
      `/api/websites/${encodedWebsiteId}/assets/${encodeURIComponent(assetId)}` +
      `?sectionId=${encodedSectionId}`
    );
  }

  function getAssetUrl(asset) {
    const baseUrl = `/api/websites/${encodedWebsiteId}/assets/${encodeURIComponent(asset.id)}`;
    return asset.version
      ? `${baseUrl}?sectionId=${encodedSectionId}&v=${asset.version}`
      : `${baseUrl}?sectionId=${encodedSectionId}`;
  }

  const saveMutation = useMutation({
    mutationFn: async (asset) => {
      const response = await fetch(getAssetEndpoint(asset.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption: asset.caption,
          altText: asset.altText.trim() || null,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "The photo details could not be saved.",
        );
      }
      return result.asset ?? asset;
    },
    onSuccess: (updatedAsset, asset) => {
      queryClient.setQueryData(queryKey, (current = []) =>
        current.map((item) =>
          item.id === asset.id
            ? {
                ...item,
                ...updatedAsset,
                caption: updatedAsset.caption ?? item.caption ?? "",
                altText: updatedAsset.altText ?? item.altText ?? "",
              }
            : item,
        ),
      );
      onSuccessMessage("Photo details saved.");
      onMutated();
    },
    onError: (error) => {
      onErrorMessage(error.message || "The photo details could not be saved.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (asset) => {
      const response = await fetch(getAssetEndpoint(asset.id), {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "The photo could not be deleted.");
      }
      return asset.id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData(queryKey, (current = []) =>
        current.filter((item) => item.id !== deletedId),
      );
      onSuccessMessage("Photo deleted.");
      onMutated();
    },
    onError: (error) => {
      onErrorMessage(error.message || "The photo could not be deleted.");
    },
  });

  const replaceMutation = useMutation({
    mutationFn: async ({ asset, file }) => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(getAssetEndpoint(asset.id), {
        method: "PUT",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "The photo could not be replaced.");
      }
      return result.asset ?? asset;
    },
    onSuccess: (updatedAsset, { asset }) => {
      queryClient.setQueryData(queryKey, (current = []) =>
        current.map((item) =>
          item.id === asset.id
            ? {
                ...item,
                ...updatedAsset,
                caption: updatedAsset.caption ?? item.caption ?? "",
                altText: updatedAsset.altText ?? item.altText ?? "",
              }
            : item,
        ),
      );
      onSuccessMessage("Photo replaced. Its caption and alt text were kept.");
      onMutated();
    },
    onError: (error) => {
      onErrorMessage(error.message || "The photo could not be replaced.");
    },
  });

  async function saveAsset(asset) {
    setSavingAssetId(asset.id);
    onErrorMessage("");
    onSuccessMessage("");
    try {
      await saveMutation.mutateAsync(asset);
    } finally {
      setSavingAssetId(null);
    }
  }

  async function replaceAsset(asset, event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    onErrorMessage("");
    onSuccessMessage("");

    if (!ACCEPTED_TYPES.includes(file.type)) {
      onErrorMessage("Choose a JPEG, PNG or WebP image.");
      input.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      onErrorMessage("The replacement image must be between 1 byte and 10 MB.");
      input.value = "";
      return;
    }

    setReplacingAssetId(asset.id);
    try {
      await replaceMutation.mutateAsync({ asset, file });
    } finally {
      setReplacingAssetId(null);
      input.value = "";
    }
  }

  async function deleteAsset(asset) {
    if (!window.confirm("Delete this photo? This action cannot be undone.")) {
      return;
    }

    onErrorMessage("");
    onSuccessMessage("");
    setDeletingAssetId(asset.id);
    try {
      await deleteMutation.mutateAsync(asset);
    } finally {
      setDeletingAssetId(null);
    }
  }

  return {
    getAssetUrl,
    savingAssetId,
    replacingAssetId,
    deletingAssetId,
    saveAsset,
    replaceAsset,
    deleteAsset,
  };
}
