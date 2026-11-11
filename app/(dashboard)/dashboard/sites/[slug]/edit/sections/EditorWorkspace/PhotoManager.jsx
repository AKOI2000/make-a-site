"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { websiteKeys } from "@/app/lib/query-keys";
import "./PhotoManager.scss";

import PhotoUpload from "./components/PhotoUpload";
import PhotoCard from "./components/PhotoCard";
import PhotoStatus from "./components/PhotoStatus";

export default function PhotoManager({
  websiteId,
  sectionId = "memories",
  selectedAssetId = null,
  onSelectAsset,
  allowMultiple = true,
}) {
  const queryClient = useQueryClient();
  const [savingAssetId, setSavingAssetId] = useState(null);
  const [replacingAssetId, setReplacingAssetId] = useState(null);
  const [deletingAssetId, setDeletingAssetId] = useState(null);
  const [selectingAssetId, setSelectingAssetId] = useState(null);
  const [message, setMessage] = useState("");
  const [localError, setLocalError] = useState("");

  const isFinalPhotograph = sectionId === "final-photograph";

  const queryKey =
    websiteId && sectionId
      ? websiteKeys.assets(websiteId, sectionId)
      : ["website", websiteId, "assets", sectionId];

  const assetQuery = useQuery({
    queryKey,
    enabled: Boolean(websiteId && sectionId),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    queryFn: async () => {
      const response = await fetch(
        `/api/websites/${encodeURIComponent(websiteId)}/assets?sectionId=${encodeURIComponent(sectionId)}`,
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "The uploaded photos could not be retrieved.",
        );
      }

      return (result.assets ?? []).map((asset) => ({
        ...asset,
        caption: asset.caption ?? "",
        altText: asset.altText ?? "",
      }));
    },
  });

  const assets = assetQuery.data ?? [];
  const showUpload = allowMultiple || assets.length === 0;

  const encodedWebsiteId = encodeURIComponent(websiteId ?? "");
  const encodedSectionId = encodeURIComponent(sectionId);

  function getAssetUrl(asset) {
    const baseUrl =
      `/api/websites/${encodedWebsiteId}/assets/${encodeURIComponent(asset.id)}`;

    return asset.previewVersion
      ? `${baseUrl}?sectionId=${encodedSectionId}&v=${asset.previewVersion}`
      : `${baseUrl}?sectionId=${encodedSectionId}`;
  }

  function getAssetEndpoint(assetId) {
    return (
      `/api/websites/${encodedWebsiteId}/assets/${encodeURIComponent(assetId)}` +
      `?sectionId=${encodedSectionId}`
    );
  }

  function handleFieldChange(assetId, field, value) {
    queryClient.setQueryData(queryKey, (current = []) =>
      current.map((asset) =>
        asset.id === assetId ? { ...asset, [field]: value } : asset,
      ),
    );
  }

  const saveAssetMutation = useMutation({
    mutationFn: async (asset) => {
      const response = await fetch(getAssetEndpoint(asset.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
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
      setMessage("Photo details saved successfully.");
      setLocalError("");
    },
    onError: (error) => {
      setLocalError(error.message || "The photo details could not be saved.");
    },
  });

  const deleteAssetMutation = useMutation({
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
      setMessage("Photo deleted successfully.");
      setLocalError("");
    },
    onError: (error) => {
      setLocalError(error.message || "The photo could not be deleted.");
    },
  });

  const replaceAssetMutation = useMutation({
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

      return result.asset ?? { ...asset, previewVersion: Date.now() };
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
                previewVersion: Date.now(),
              }
            : item,
        ),
      );
      setMessage(
        "Photo replaced successfully. Its caption and alt text were kept.",
      );
      setLocalError("");
    },
    onError: (error) => {
      setLocalError(error.message || "The photo could not be replaced.");
    },
  });

  async function handleSaveAsset(asset) {
    setSavingAssetId(asset.id);
    setLocalError("");
    setMessage("");

    try {
      await saveAssetMutation.mutateAsync(asset);
    } finally {
      setSavingAssetId(null);
    }
  }

  async function handleSelectAsset(asset) {
    if (!isFinalPhotograph || typeof onSelectAsset !== "function") return;

    setLocalError("");
    setMessage("");
    setSelectingAssetId(asset.id);

    try {
      await onSelectAsset(asset.id);
      setMessage("Final Photograph selection saved successfully.");
    } catch (selectError) {
      console.error("Selecting Final Photograph failed:", selectError);
      setLocalError(
        selectError.message || "The photograph selection could not be saved.",
      );
    } finally {
      setSelectingAssetId(null);
    }
  }

  async function handleUpload(event) {
    const input = event.target;
    const files = Array.from(input.files ?? []);

    if (files.length === 0) return;

    setLocalError("");
    setMessage("");

    if (!allowMultiple && files.length > 1) {
      setLocalError("Please select only one image.");
      input.value = "";
      return;
    }

    if (!allowMultiple && assets.length > 0) {
      setLocalError("Delete the existing image before uploading another.");
      input.value = "";
      return;
    }

    if (
      files.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type),
      )
    ) {
      setLocalError("Please select JPEG, PNG or WebP images only.");
      input.value = "";
      return;
    }

    if (files.some((file) => file.size === 0 || file.size > 10 * 1024 * 1024)) {
      setLocalError("Each image must be between 1 byte and 10 MB.");
      input.value = "";
      return;
    }

    const uploadResults = [];
    let uploadedCount = 0;
    let failedCount = 0;

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("sectionId", sectionId);

      try {
        const response = await fetch(
          `/api/websites/${encodedWebsiteId}/assets`,
          {
            method: "POST",
            body: formData,
          },
        );

        const result = await response.json();

        if (!response.ok) {
          failedCount += 1;
          setLocalError(
            result.message || "One or more photos could not be uploaded.",
          );
          continue;
        }

        if (result.asset) {
          uploadResults.push({
            ...result.asset,
            caption: result.asset.caption ?? "",
            altText: result.asset.altText ?? "",
          });

          uploadedCount += 1;
        }
      } catch (uploadError) {
        console.error("Photo upload failed:", uploadError);
        failedCount += 1;
      }
    }

    if (uploadResults.length > 0) {
      queryClient.setQueryData(queryKey, (current = []) => [
        ...current,
        ...uploadResults,
      ]);
    }

    if (uploadedCount > 0 && failedCount === 0) {
      setMessage(
        `${uploadedCount} ${uploadedCount === 1 ? "photo" : "photos"} uploaded successfully.`,
      );
      setLocalError("");
    } else if (uploadedCount > 0) {
      setMessage(`${uploadedCount} photo(s) uploaded. Some uploads failed.`);
    } else if (failedCount === 0) {
      setLocalError("No photos were uploaded.");
    }

    input.value = "";
  }

  async function handleReplace(asset, event) {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) return;

    setLocalError("");
    setMessage("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setLocalError("Choose a JPEG, PNG or WebP image.");
      input.value = "";
      return;
    }

    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setLocalError("The replacement image must be between 1 byte and 10 MB.");
      input.value = "";
      return;
    }

    setReplacingAssetId(asset.id);

    try {
      await replaceAssetMutation.mutateAsync({ asset, file });
    } finally {
      setReplacingAssetId(null);
      input.value = "";
    }
  }

  async function handleDelete(asset) {
    const confirmed = window.confirm(
      "Delete this photo? This action cannot be undone.",
    );

    if (!confirmed) return;

    setLocalError("");
    setMessage("");
    setDeletingAssetId(asset.id);

    try {
      await deleteAssetMutation.mutateAsync(asset);
    } finally {
      setDeletingAssetId(null);
    }
  }

  function isBusy(assetId) {
    return (
      savingAssetId === assetId ||
      replacingAssetId === assetId ||
      deletingAssetId === assetId ||
      selectingAssetId === assetId
    );
  }

  return (
    <section className="photo-manager">
      <h3>
        {isFinalPhotograph ? "Choose a photograph" : "Memory Wall photos"}
      </h3>

      <p>
        {isFinalPhotograph
          ? "Upload a photograph and select the one you want to use in the Final Photograph section."
          : "Upload the photos you want to include in the birthday website. JPEG, PNG and WebP images are supported, up to 10 MB each."}
      </p>

      {showUpload && (
        <PhotoUpload
          isUploading={assetQuery.isFetching}
          isLoading={assetQuery.isLoading && !assets.length}
          onUpload={handleUpload}
          multiple={allowMultiple}
        />
      )}

      <PhotoStatus
        isLoading={assetQuery.isLoading && !assets.length}
        isUploading={assetQuery.isFetching && !assetQuery.isLoading}
        message={message}
        error={localError || assetQuery.error?.message || ""}
      />

      {!assetQuery.isLoading && assets.length === 0 && (
        <p>You have not uploaded any photos yet.</p>
      )}

      {assets.length > 0 && (
        <div className="photo-manager__grid">
          {assets.map((asset) => (
            <div key={asset.id}>
              {isFinalPhotograph && (
                <p>
                  {selectedAssetId === asset.id ? "Currently selected" : ""}
                </p>
              )}

              <PhotoCard
                asset={asset}
                imageUrl={getAssetUrl(asset)}
                isSaving={savingAssetId === asset.id}
                isReplacing={replacingAssetId === asset.id}
                isDeleting={deletingAssetId === asset.id}
                isBusy={isBusy(asset.id)}
                onFieldChange={handleFieldChange}
                onSave={handleSaveAsset}
                onReplace={handleReplace}
                onDelete={handleDelete}
              />

              {isFinalPhotograph && (
                <button
                  type="button"
                  disabled={Boolean(selectingAssetId) || isBusy(asset.id)}
                  onClick={() => handleSelectAsset(asset)}
                >
                  {selectingAssetId === asset.id
                    ? "Saving selection..."
                    : selectedAssetId === asset.id
                      ? "Selected photo"
                      : "Use this photo"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
