"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useEditor } from "../../editor-context";
import { assetsQueryOptions } from "./asset-query";
import PendingPhoto from "./components/PendingPhoto";
import PhotoCard from "./components/PhotoCard";
import PhotoStatus from "./components/PhotoStatus";
import PhotoUpload from "./components/PhotoUpload";
import { usePhotoMutations } from "./hooks/usePhotoMutations";
import { usePhotoUploadQueue } from "./hooks/usePhotoUploadQueue";
import "./PhotoManager.scss";

export default function PhotoManager({
  websiteId,
  sectionId = "memories",
  selectedAssetId = null,
  onSelectAsset,
  allowMultiple = true,
}) {
  const { bumpPreview } = useEditor();
  const [selectingAssetId, setSelectingAssetId] = useState(null);
  const [message, setMessage] = useState("");
  const [localError, setLocalError] = useState("");

  const isFinalPhotograph = sectionId === "final-photograph";
  const queryOptions = assetsQueryOptions(websiteId, sectionId);
  const assetQuery = useQuery(queryOptions);
  const assets = assetQuery.data ?? [];

  const {
    getAssetUrl,
    savingAssetId,
    replacingAssetId,
    deletingAssetId,
    saveAsset,
    replaceAsset,
    deleteAsset,
  } = usePhotoMutations({
    websiteId,
    sectionId,
    queryKey: queryOptions.queryKey,
    onSuccessMessage: (msg) => {
      setMessage(msg);
      if (msg) setLocalError("");
    },
    onErrorMessage: setLocalError,
    onMutated: bumpPreview,
  });

  const {
    pending,
    batch,
    isUploading,
    localPreviews,
    uploadFiles,
    retryPending,
    removePending,
    releaseLocalPreview,
  } = usePhotoUploadQueue({
    websiteId,
    sectionId,
    queryKey: queryOptions.queryKey,
    allowMultiple,
    existingCount: assets.length,
    onSuccessMessage: setMessage,
    onErrorMessage: setLocalError,
    onUploaded: bumpPreview,
  });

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

  function isBusy(assetId) {
    return (
      savingAssetId === assetId ||
      replacingAssetId === assetId ||
      deletingAssetId === assetId ||
      selectingAssetId === assetId
    );
  }

  const showUpload = allowMultiple || (assets.length === 0 && !isUploading);
  const isLoadingList = assetQuery.isLoading && !assets.length;

  return (
    <section
      className="photo-manager"
      aria-label={isFinalPhotograph ? "Photograph" : "Photos"}
    >
      {showUpload && (
        <PhotoUpload
          id={`photo-upload-${sectionId}`}
          isLoading={isLoadingList}
          onUpload={uploadFiles}
          multiple={allowMultiple}
          label={isFinalPhotograph ? "Add a photograph" : "Add photos"}
        />
      )}

      <PhotoStatus
        isLoading={isLoadingList}
        message={
          isUploading && batch.total > 1
            ? `Uploading photos: ${batch.settled} of ${batch.total} done`
            : message
        }
        error={localError || assetQuery.error?.message || ""}
      />

      {!assetQuery.isLoading && assets.length === 0 && pending.length === 0 && (
        <p className="photo-manager__empty">
          {isFinalPhotograph
            ? "No photograph yet. Add one, then choose it below."
            : "No photos yet."}
        </p>
      )}

      {(assets.length > 0 || pending.length > 0) && (
        <ul className="photo-manager__grid">
          {assets.map((asset) => {
            const isSelected = selectedAssetId === asset.id;

            return (
              <li
                key={asset.id}
                className="photo-manager__cell"
                data-selected={isFinalPhotograph && isSelected}
              >
                <PhotoCard
                  asset={asset}
                  imageUrl={getAssetUrl(asset)}
                  placeholderUrl={localPreviews[asset.id]}
                  onImageLoad={releaseLocalPreview}
                  isSaving={savingAssetId === asset.id}
                  isReplacing={replacingAssetId === asset.id}
                  isDeleting={deletingAssetId === asset.id}
                  isBusy={isBusy(asset.id)}
                  onSave={saveAsset}
                  onReplace={replaceAsset}
                  onDelete={deleteAsset}
                />

                {isFinalPhotograph && (
                  <button
                    type="button"
                    className="photo-manager__select"
                    aria-pressed={isSelected}
                    disabled={Boolean(selectingAssetId) || isBusy(asset.id)}
                    onClick={() => handleSelectAsset(asset)}
                  >
                    {selectingAssetId === asset.id
                      ? "Saving…"
                      : isSelected
                        ? "Shown in the final section"
                        : "Use this photo"}
                  </button>
                )}
              </li>
            );
          })}

          {pending.map((item) => (
            <PendingPhoto
              key={item.key}
              item={item}
              onRetry={() => retryPending(item.key)}
              onDismiss={() => removePending(item.key)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
