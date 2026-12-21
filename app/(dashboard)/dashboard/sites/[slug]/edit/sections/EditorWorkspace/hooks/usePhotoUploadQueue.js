"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { uploadWithProgress } from "@/app/lib/upload-with-progress";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;
// One at a time: the server adds photos in a serializable transaction (to
// enforce the photo limit), and parallel uploads collided there.
const UPLOAD_CONCURRENCY = 1;

function getFileError(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return "Only JPEG, PNG or WebP photos can be added.";
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return "This photo is over 10 MB.";
  }
  return "";
}

function normaliseAsset(asset) {
  return { ...asset, caption: asset.caption ?? "", altText: asset.altText ?? "" };
}

export function usePhotoUploadQueue({
  websiteId,
  sectionId,
  queryKey,
  allowMultiple,
  existingCount,
  onSuccessMessage,
  onErrorMessage,
  onUploaded,
}) {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState([]);
  const [batch, setBatch] = useState({ total: 0, done: 0, settled: 0 });
  const [localPreviews, setLocalPreviews] = useState({});

  const filesRef = useRef(new Map());
  const queueRef = useRef([]);
  const activeCountRef = useRef(0);
  const batchRef = useRef({ total: 0, done: 0, settled: 0 });
  const localPreviewsRef = useRef(new Map());

  const encodedWebsiteId = encodeURIComponent(websiteId ?? "");
  const activePending = pending.filter((item) => item.phase !== "error");
  const isUploading = activePending.length > 0;

  useEffect(() => {
    const files = filesRef.current;
    const previews = localPreviewsRef.current;

    return () => {
      files.forEach(({ previewUrl }) => previewUrl && URL.revokeObjectURL(previewUrl));
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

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

  function finishIfIdle() {
    if (activeCountRef.current > 0 || queueRef.current.length > 0) return;

    const { done } = batchRef.current;
    if (done > 0) {
      onSuccessMessage(`${done} ${done === 1 ? "photo" : "photos"} added.`);
    }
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

      // Keep the local preview visible until the stored photo finishes loading.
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
      onUploaded();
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

  function uploadFiles(fileList) {
    let files = Array.from(fileList ?? []);
    if (files.length === 0) return;

    onErrorMessage("");
    onSuccessMessage("");

    if (!allowMultiple) {
      if (existingCount > 0 || isUploading) {
        onErrorMessage("Delete the current photograph before adding another.");
        return;
      }

      if (files.length > 1) {
        onErrorMessage("Only the first photo was added. This section shows one photograph.");
        files = files.slice(0, 1);
      }
    }

    const newItems = files.map((file) => {
      const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const error = getFileError(file);
      const previewUrl = ACCEPTED_TYPES.includes(file.type)
        ? URL.createObjectURL(file)
        : "";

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

  function retryPending(key) {
    updatePending(key, { phase: "waiting", progress: 0, error: "" });
    enqueue([key]);
  }

  function releaseLocalPreview(assetId) {
    const url = localPreviewsRef.current.get(assetId);
    if (!url) return;
    localPreviewsRef.current.delete(assetId);
    URL.revokeObjectURL(url);
    setLocalPreviews(({ [assetId]: _done, ...rest }) => rest);
  }

  return {
    pending,
    batch,
    isUploading,
    localPreviews,
    uploadFiles,
    retryPending,
    removePending,
    releaseLocalPreview,
  };
}
