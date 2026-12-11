"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { assetsQueryOptions } from "./asset-query";
import { useEditor } from "../../editor-context";
import "./PhotoManager.scss";

import PhotoUpload from "./components/PhotoUpload";
import PhotoCard from "./components/PhotoCard";
import PhotoStatus from "./components/PhotoStatus";
import PendingPhoto from "./components/PendingPhoto";
import { uploadWithProgress } from "./components/upload-with-progress";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;
// One at a time: the server adds photos in a serializable transaction (to
// enforce the photo limit), and parallel uploads collided there.
const UPLOAD_CONCURRENCY = 1;

function getFileError(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Only JPEG, PNG or WebP photos can be added.";
  if (file.size === 0 || file.size > MAX_FILE_SIZE) return "This photo is over 10 MB.";
  return "";
}

function normaliseAsset(asset) {
  return { ...asset, caption: asset.caption ?? "", altText: asset.altText ?? "" };
}

export default function PhotoManager({
  websiteId,
  sectionId = "memories",
  selectedAssetId = null,
  onSelectAsset,
  allowMultiple = true,
}) {
  const queryClient = useQueryClient();
  const { bumpPreview } = useEditor();
  const [savingAssetId, setSavingAssetId] = useState(null);
  const [replacingAssetId, setReplacingAssetId] = useState(null);
  const [deletingAssetId, setDeletingAssetId] = useState(null);
  const [selectingAssetId, setSelectingAssetId] = useState(null);
  const [message, setMessage] = useState("");
  const [localError, setLocalError] = useState("");
  // Photos on their way up, shown as tiles: waiting, uploading, processing
  // or failed. Files and local previews live in refs, keyed by tile.
  const [pending, setPending] = useState([]);
  const [batch, setBatch] = useState({ total: 0, done: 0, settled: 0 });
  const filesRef = useRef(new Map());
  const queueRef = useRef([]);
  const activeCountRef = useRef(0);
  const batchRef = useRef({ total: 0, done: 0, settled: 0 });
  // assetId -> local object URL, shown until the stored photo has loaded.
  // The ref copy is only for revoking them on unmount.
  const [localPreviews, setLocalPreviews] = useState({});
  const localPreviewsRef = useRef(new Map());

  useEffect(() => {
    const files = filesRef.current;
    const previews = localPreviewsRef.current;

    return () => {
      files.forEach(({ previewUrl }) => previewUrl && URL.revokeObjectURL(previewUrl));
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const isFinalPhotograph = sectionId === "final-photograph";

  const queryOptions = assetsQueryOptions(websiteId, sectionId);
  const { queryKey } = queryOptions;
  const assetQuery = useQuery(queryOptions);

  const assets = assetQuery.data ?? [];
  const activePending = pending.filter((item) => item.phase !== "error");
  const isUploading = activePending.length > 0;
  const showUpload = allowMultiple || (assets.length === 0 && !isUploading);

  const encodedWebsiteId = encodeURIComponent(websiteId ?? "");
  const encodedSectionId = encodeURIComponent(sectionId);

  function getAssetUrl(asset) {
    const baseUrl =
      `/api/websites/${encodedWebsiteId}/assets/${encodeURIComponent(asset.id)}`;

    // The version changes whenever the photo does, so the browser can keep
    // a copy instead of downloading every photo on each visit.
    const version = asset.version;

    return version
      ? `${baseUrl}?sectionId=${encodedSectionId}&v=${version}`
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
      setMessage("Photo details saved.");
      bumpPreview();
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
      setMessage("Photo deleted.");
      bumpPreview();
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
      setMessage("Photo replaced. Its caption and alt text were kept.");
      bumpPreview();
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

  function updatePending(key, patch) {
    setPending((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  }

  function removePending(key, { revoke = true } = {}) {
    const entry = filesRef.current.get(key);
    if (revoke && entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl);
    filesRef.current.delete(key);
    setPending((current) => current.filter((item) => item.key !== key));
  }

  function updateBatch(patch) {
    batchRef.current = { ...batchRef.current, ...patch };
    setBatch(batchRef.current);
  }

  // Called when an upload settles. Once the queue is empty, says how it went.
  function finishIfIdle() {
    if (activeCountRef.current > 0 || queueRef.current.length > 0) return;

    const { done } = batchRef.current;
    if (done > 0) setMessage(`${done} ${done === 1 ? "photo" : "photos"} added.`);
    updateBatch({ total: 0, done: 0, settled: 0 });
  }

  async function runUpload(key) {
    const entry = filesRef.current.get(key);
    if (!entry) return;

    updatePending(key, { phase: "uploading", progress: 0, error: "" });

    const formData = new FormData();
    formData.append("file", entry.file);
    formData.append("sectionId", sectionId);

    try {
      const { ok, body } = await uploadWithProgress(
        `/api/websites/${encodedWebsiteId}/assets`,
        formData,
        {
          onProgress: (progress) => updatePending(key, { progress }),
          onSent: () => updatePending(key, { phase: "processing", progress: 1 }),
        },
      );

      if (!ok || !body.asset) {
        throw new Error(body.message || "This photo could not be uploaded.");
      }

      const asset = normaliseAsset(body.asset);

      // The card shows the local copy until the stored photo arrives.
      if (entry.previewUrl) {
        localPreviewsRef.current.set(asset.id, entry.previewUrl);
        setLocalPreviews((current) => ({ ...current, [asset.id]: entry.previewUrl }));
      }
      queryClient.setQueryData(queryKey, (current = []) => [...current, asset]);
      removePending(key, { revoke: false });
      updateBatch({
        done: batchRef.current.done + 1,
        settled: batchRef.current.settled + 1,
      });
      bumpPreview();
    } catch (uploadError) {
      updatePending(key, {
        phase: "error",
        error:
          uploadError.message === "Network error"
            ? "The connection dropped before this photo finished uploading."
            : uploadError.message,
        canRetry: true,
      });
      updateBatch({ settled: batchRef.current.settled + 1 });
    }
  }

  function pumpQueue() {
    while (activeCountRef.current < UPLOAD_CONCURRENCY && queueRef.current.length > 0) {
      const key = queueRef.current.shift();
      activeCountRef.current += 1;

      runUpload(key).finally(() => {
        activeCountRef.current -= 1;
        pumpQueue();
        finishIfIdle();
      });
    }
  }

  function enqueue(keys) {
    if (keys.length === 0) return;
    queueRef.current.push(...keys);
    updateBatch({ total: batchRef.current.total + keys.length });
    pumpQueue();
  }

  function handleUpload(fileList) {
    let files = Array.from(fileList ?? []);

    if (files.length === 0) return;

    setLocalError("");
    setMessage("");

    if (!allowMultiple) {
      if (assets.length > 0 || isUploading) {
        setLocalError("Delete the current photograph before adding another.");
        return;
      }

      if (files.length > 1) {
        setLocalError("Only the first photo was added. This section shows one photograph.");
        files = files.slice(0, 1);
      }
    }

    const newItems = files.map((file) => {
      const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const error = getFileError(file);
      const previewUrl = ACCEPTED_TYPES.includes(file.type) ? URL.createObjectURL(file) : "";

      filesRef.current.set(key, { file, previewUrl });

      return {
        key,
        name: file.name,
        previewUrl,
        phase: error ? "error" : "waiting",
        progress: 0,
        error,
        canRetry: false,
      };
    });

    setPending((current) => [...current, ...newItems]);
    enqueue(newItems.filter((item) => item.phase === "waiting").map((item) => item.key));
  }

  function handleRetry(key) {
    updatePending(key, { phase: "waiting", progress: 0, error: "" });
    enqueue([key]);
  }

  function handleLocalPreviewDone(assetId) {
    const url = localPreviewsRef.current.get(assetId);
    if (!url) return;
    localPreviewsRef.current.delete(assetId);
    URL.revokeObjectURL(url);
    setLocalPreviews(({ [assetId]: _done, ...rest }) => rest);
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

  const isLoadingList = assetQuery.isLoading && !assets.length;

  return (
    <section className="photo-manager" aria-label={isFinalPhotograph ? "Photograph" : "Photos"}>
      {showUpload && (
        <PhotoUpload
          id={`photo-upload-${sectionId}`}
          isLoading={isLoadingList}
          onUpload={handleUpload}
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
              <li key={asset.id} className="photo-manager__cell" data-selected={isFinalPhotograph && isSelected}>
                <PhotoCard
                  asset={asset}
                  imageUrl={getAssetUrl(asset)}
                  placeholderUrl={localPreviews[asset.id]}
                  onImageLoad={handleLocalPreviewDone}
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
              onRetry={() => handleRetry(item.key)}
              onDismiss={() => removePending(item.key)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
