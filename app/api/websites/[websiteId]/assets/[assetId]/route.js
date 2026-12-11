import { randomUUID } from "node:crypto";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePublicWebsite } from "@/lib/revalidate";
import {
  deleteObjectQuietly,
  getImageResponse,
  putWebpImage,
} from "@/lib/storage";
import {
  PRIVATE_IMMUTABLE_IMAGE_HEADERS,
  PRIVATE_NO_STORE_HEADERS,
  UploadError,
  convertUploadToWebp,
  getRequestedSection,
  isRequestTooLarge,
  getAssetVersion,
  privateJson,
  withAssetVersion,
} from "@/lib/uploads";

const ASSET_SELECT = {
  id: true,
  websiteId: true,
  sectionId: true,
  altText: true,
  caption: true,
  sortOrder: true,
  createdAt: true,
  storageKey: true,
};

const MAX_DETAIL_LENGTH = 500;

/**
 * Shared start of every handler: checks the session and finds an asset the
 * user owns. Returns { asset, userId, websiteId } or { response } to send.
 */
async function getOwnedAssetFromRequest(request, params) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return { response: privateJson({ message: "You must sign in first." }, 401) };
  }

  const { websiteId, assetId } = await params;
  const { sectionId, error } = getRequestedSection(request);

  if (error) {
    return { response: privateJson({ message: error }, 400) };
  }

  const asset = await prisma.giftAsset.findFirst({
    where: {
      id: assetId,
      websiteId,
      ownerId: userId,
      status: "READY",
      ...(sectionId ? { sectionId } : {}),
    },
    select: {
      ...ASSET_SELECT,
      website: { select: { slug: true } },
    },
  });

  if (!asset) {
    return { response: privateJson({ message: "Image not found." }, 404) };
  }

  return { asset, userId, websiteId };
}

// GET: Retrieve an image from private storage.
export async function GET(request, { params }) {
  try {
    const { asset, response } = await getOwnedAssetFromRequest(request, params);

    if (response) return response;

    // A URL naming the current version can be cached: replacing the image
    // gives it a new version, and so a new URL.
    const requestedVersion = new URL(request.url).searchParams.get("v");
    const isCurrentVersion =
      requestedVersion && requestedVersion === getAssetVersion(asset.storageKey);

    const imageResponse = await getImageResponse(
      asset.storageKey,
      isCurrentVersion ? PRIVATE_IMMUTABLE_IMAGE_HEADERS : PRIVATE_NO_STORE_HEADERS,
    );

    return (
      imageResponse ?? privateJson({ message: "Image not found." }, 404)
    );
  } catch (error) {
    console.error("Image retrieval failed:", {
      name: error.name,
      message: error.message,
    });

    return privateJson({ message: "The image could not be retrieved." }, 500);
  }
}

// PATCH: Update a photo's caption and alt text.
export async function PATCH(request, { params }) {
  try {
    const { asset, response } = await getOwnedAssetFromRequest(request, params);

    if (response) return response;

    let body;

    try {
      body = await request.json();
    } catch {
      return privateJson({ message: "Invalid request body." }, 400);
    }

    const { caption, altText } = body ?? {};
    const isTextOrEmpty = (value) =>
      value === undefined || value === null || typeof value === "string";

    if (!isTextOrEmpty(caption) || !isTextOrEmpty(altText)) {
      return privateJson({ message: "Caption and alt text must be text." }, 400);
    }

    if (
      (typeof caption === "string" && caption.length > MAX_DETAIL_LENGTH) ||
      (typeof altText === "string" && altText.length > MAX_DETAIL_LENGTH)
    ) {
      return privateJson(
        {
          message: `Caption and alt text must be ${MAX_DETAIL_LENGTH} characters or fewer.`,
        },
        400,
      );
    }

    const data = {};

    if (caption !== undefined) {
      data.caption = caption?.trim() || null;
    }

    if (altText !== undefined) {
      data.altText = altText?.trim() || null;
    }

    if (Object.keys(data).length === 0) {
      return privateJson({ message: "No photo details were provided." }, 400);
    }

    const updatedAsset = await prisma.giftAsset.update({
      where: { id: asset.id },
      data,
      select: ASSET_SELECT,
    });

    revalidatePublicWebsite(asset.website.slug);

    return privateJson({
      message: "Photo details saved successfully.",
      asset: withAssetVersion(updatedAsset),
    });
  } catch (error) {
    console.error("Photo details update failed:", {
      name: error.name,
      message: error.message,
    });

    return privateJson({ message: "Photo details could not be saved." }, 500);
  }
}

// PUT: Replace the image while preserving its asset ID and details.
export async function PUT(request, { params }) {
  let newStorageKey;

  try {
    const { asset, userId, websiteId, response } =
      await getOwnedAssetFromRequest(request, params);

    if (response) return response;

    if (isRequestTooLarge(request)) {
      return privateJson({ message: "The upload request is too large." }, 413);
    }

    const formData = await request.formData();
    const outputBuffer = await convertUploadToWebp(formData.get("file"));

    newStorageKey = `users/${userId}/websites/${websiteId}/${randomUUID()}.webp`;
    await putWebpImage(newStorageKey, outputBuffer);

    const updatedAsset = await prisma.giftAsset.update({
      where: { id: asset.id },
      data: { storageKey: newStorageKey },
      select: ASSET_SELECT,
    });

    // The new image is saved; from here on, failures only leave an orphan.
    const oldStorageKey = asset.storageKey;
    newStorageKey = null;
    await deleteObjectQuietly(oldStorageKey, "Old image cleanup after replacement");

    revalidatePublicWebsite(asset.website.slug);

    return privateJson({
      message: "Image replaced successfully.",
      asset: withAssetVersion(updatedAsset),
    });
  } catch (error) {
    if (newStorageKey) {
      await deleteObjectQuietly(newStorageKey, "Replacement upload cleanup");
    }

    if (error instanceof UploadError) {
      return privateJson({ message: error.message }, error.status);
    }

    console.error("Image replacement failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
    });

    return privateJson({ message: "The image could not be replaced." }, 500);
  }
}

// DELETE: Remove the database record and its stored image.
export async function DELETE(request, { params }) {
  try {
    const { asset, response } = await getOwnedAssetFromRequest(request, params);

    if (response) return response;

    await prisma.giftAsset.delete({
      where: { id: asset.id },
    });

    await deleteObjectQuietly(asset.storageKey, "Image cleanup after deletion");

    revalidatePublicWebsite(asset.website.slug);

    return privateJson({
      message: "Photo deleted successfully.",
      assetId: asset.id,
    });
  } catch (error) {
    console.error("Photo deletion failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
    });

    return privateJson({ message: "The photo could not be deleted." }, 500);
  }
}
