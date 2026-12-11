import { toWebp } from "@/lib/process-image";

export { getAssetVersion, withAssetVersion } from "@/lib/asset-version";

// Shared rules and helpers for image upload and image-serving routes.

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const PUBLIC_IMAGE_CACHE_HEADERS = {
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
};

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, max-age=0, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
  Vary: "Cookie, Authorization",
};

// For a private image requested with its current version: the URL changes
// whenever the image does, so the browser may keep it for good.
export const PRIVATE_IMMUTABLE_IMAGE_HEADERS = {
  "Cache-Control": "private, max-age=31536000, immutable",
  Vary: "Cookie, Authorization",
};

export class UploadError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "UploadError";
    this.status = status;
  }
}

/** JSON response with private, uncacheable headers. */
export function privateJson(body, status = 200) {
  return Response.json(body, {
    status,
    headers: PRIVATE_NO_STORE_HEADERS,
  });
}

export function isRequestTooLarge(request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  return contentLength > MAX_REQUEST_SIZE;
}

export function normaliseSectionId(value) {
  if (typeof value !== "string") return null;

  const sectionId = value.trim();

  if (!sectionId || sectionId.length > 100) return null;

  return sectionId;
}

/**
 * Reads the optional ?sectionId= query parameter.
 * Returns { sectionId, error }; sectionId is null when it is absent.
 */
export function getRequestedSection(request) {
  const values = new URL(request.url).searchParams.getAll("sectionId");

  if (values.length === 0) {
    return { sectionId: null, error: null };
  }

  if (values.length > 1) {
    return { sectionId: null, error: "Provide at most one section ID." };
  }

  const sectionId = normaliseSectionId(values[0]);

  if (!sectionId) {
    return { sectionId: null, error: "A valid section ID is required." };
  }

  return { sectionId, error: null };
}

/** Returns an error message for an invalid image file, or null. */
export function getImageFileError(file) {
  if (!file || typeof file === "string") {
    return "Please select an image.";
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPEG, PNG and WebP images are allowed.";
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return "Images must be between 1 byte and 10 MB.";
  }

  return null;
}

/** Converts an uploaded image to WebP. Throws UploadError on bad input. */
export async function convertUploadToWebp(file) {
  const fileError = getImageFileError(file);

  if (fileError) {
    throw new UploadError(fileError);
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());

  try {
    return await toWebp(inputBuffer);
  } catch (error) {
    console.error("Image processing failed:", { message: error.message });

    throw new UploadError(
      "The image could not be processed. Please try another image.",
    );
  }
}
