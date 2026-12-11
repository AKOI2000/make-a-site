// Kept apart from lib/uploads.js so pages can use it without the image
// converter.

/**
 * A short, stable version for an asset's current image. Storage keys end in
 * a random UUID that changes on every replacement, so its first characters
 * identify the image without exposing the rest of the key.
 */
export function getAssetVersion(storageKey) {
  const fileName = String(storageKey ?? "").split("/").pop() ?? "";
  return fileName.replace(/\.[a-z0-9]+$/i, "").replace(/-/g, "").slice(0, 12);
}

/** Swaps an asset's storageKey for its public version. */
export function withAssetVersion({ storageKey, ...asset }) {
  return { ...asset, version: getAssetVersion(storageKey) };
}
