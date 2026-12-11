"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const EditorContext = createContext(null);

/**
 * Tracks every save in the editor so one status chip can report it, and
 * tells the live preview when to reload.
 *
 * save(key, task): runs task() (a server action returning { error } or a
 * result). Saves with the same key run one after another, so the last
 * change always lands last. Never throws; resolves to the task's result,
 * or { error } on failure.
 */
export function EditorProvider({ children }) {
  const [savingKeys, setSavingKeys] = useState(() => new Set());
  const [failure, setFailure] = useState(null); // { key, message, retry }
  const [savedAt, setSavedAt] = useState(0);
  const [previewVersion, setPreviewVersion] = useState(0);
  const chains = useRef(new Map());

  const bumpPreview = useCallback(() => {
    setPreviewVersion((version) => version + 1);
  }, []);

  const save = useCallback(
    (key, task, { refreshPreview = true } = {}) => {
      async function run() {
        setSavingKeys((keys) => new Set(keys).add(key));

        let result;
        try {
          result = await task();
        } catch (error) {
          console.error(`Save failed (${key}):`, error);
          result = { error: "Couldn't reach the server." };
        }

        setSavingKeys((keys) => {
          const next = new Set(keys);
          next.delete(key);
          return next;
        });

        if (result?.error) {
          // Kept so the status chip's Retry can run the same save again.
          setFailure({ key, message: result.error, task, refreshPreview });
        } else {
          setFailure((current) => (current?.key === key ? null : current));
          setSavedAt(Date.now());
          if (refreshPreview) bumpPreview();
        }

        return result;
      }

      const previous = chains.current.get(key) ?? Promise.resolve();
      const next = previous.then(run, run);
      chains.current.set(key, next);
      return next;
    },
    [bumpPreview],
  );

  const value = useMemo(
    () => ({
      save,
      savingKeys,
      failure,
      savedAt,
      previewVersion,
      bumpPreview,
      retry: () => {
        if (failure) save(failure.key, failure.task, { refreshPreview: failure.refreshPreview });
      },
    }),
    [save, savingKeys, failure, savedAt, previewVersion, bumpPreview],
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor() {
  const context = useContext(EditorContext);

  if (!context) {
    throw new Error("useEditor must be used inside <EditorProvider>.");
  }

  return context;
}
