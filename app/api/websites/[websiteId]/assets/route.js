import { randomUUID } from "node:crypto";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePublicWebsite } from "@/lib/revalidate";
import { deleteObjectQuietly, putWebpImage } from "@/lib/storage";
import {
  UploadError,
  convertUploadToWebp,
  isRequestTooLarge,
  normaliseSectionId,
  privateJson,
  withAssetVersion,
} from "@/lib/uploads";

const MAX_ASSETS_PER_WEBSITE = 30;
const MAX_TRANSACTION_ATTEMPTS = 3;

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

function assetLimitError() {
  return new UploadError(
    `This website has reached its ${MAX_ASSETS_PER_WEBSITE}-photo limit.`,
  );
}

/**
 * Checks the photo limit and creates the asset in one serializable
 * transaction, so simultaneous uploads cannot exceed the limit.
 * New photos go after the section's highest position, which stays
 * correct after photos are deleted.
 */
async function createAssetWithinLimit({ userId, websiteId, sectionId, storageKey }) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const assetCount = await tx.giftAsset.count({
            where: { websiteId },
          });

          if (assetCount >= MAX_ASSETS_PER_WEBSITE) {
            throw assetLimitError();
          }

          const { _max } = await tx.giftAsset.aggregate({
            where: { websiteId, sectionId },
            _max: { sortOrder: true },
          });

          return tx.giftAsset.create({
            data: {
              ownerId: userId,
              websiteId,
              sectionId,
              storageKey,
              sortOrder: (_max.sortOrder ?? -1) + 1,
              status: "READY",
            },
            select: ASSET_SELECT,
          });
        },
        { isolationLevel: "Serializable" },
      );
    } catch (error) {
      // P2034: serialization conflict with a concurrent upload; retry.
      if (error?.code !== "P2034" || attempt >= MAX_TRANSACTION_ATTEMPTS) {
        throw error;
      }
    }
  }
}

export async function POST(request, { params }) {
  let storageKey;

  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return privateJson({ message: "You must sign in first." }, 401);
    }

    const { websiteId } = await params;

    const website = await prisma.giftWebsite.findFirst({
      where: { id: websiteId, ownerId: userId },
      select: { id: true, slug: true },
    });

    if (!website) {
      return privateJson({ message: "Website not found." }, 404);
    }

    if (isRequestTooLarge(request)) {
      return privateJson({ message: "The upload request is too large." }, 413);
    }

    const formData = await request.formData();
    const sectionId = normaliseSectionId(formData.get("sectionId"));

    if (!sectionId) {
      return privateJson({ message: "A valid section ID is required." }, 400);
    }

    // Quick check so a full website doesn't pay for image processing.
    // The transaction below is the authoritative check.
    const assetCount = await prisma.giftAsset.count({
      where: { websiteId },
    });

    if (assetCount >= MAX_ASSETS_PER_WEBSITE) {
      throw assetLimitError();
    }

    const outputBuffer = await convertUploadToWebp(formData.get("file"));

    storageKey = `users/${userId}/websites/${websiteId}/${randomUUID()}.webp`;
    await putWebpImage(storageKey, outputBuffer);

    const asset = await createAssetWithinLimit({
      userId,
      websiteId,
      sectionId,
      storageKey,
    });

    revalidatePublicWebsite(website.slug);

    return privateJson(
      { message: "Image uploaded successfully.", asset: withAssetVersion(asset) },
      201,
    );
  } catch (error) {
    if (storageKey) {
      await deleteObjectQuietly(storageKey, "Upload cleanup");
    }

    if (error instanceof UploadError) {
      return privateJson({ message: error.message }, error.status);
    }

    console.error("Image upload failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
    });

    return privateJson({ message: "The image could not be uploaded." }, 500);
  }
}

export async function GET(request, { params }) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return privateJson({ message: "You must sign in first." }, 401);
    }

    const { websiteId } = await params;
    const sectionId = normaliseSectionId(
      new URL(request.url).searchParams.get("sectionId"),
    );

    if (!sectionId) {
      return privateJson({ message: "A valid section ID is required." }, 400);
    }

    const website = await prisma.giftWebsite.findFirst({
      where: { id: websiteId, ownerId: userId },
      select: { id: true },
    });

    if (!website) {
      return privateJson({ message: "Website not found." }, 404);
    }

    const assets = await prisma.giftAsset.findMany({
      where: {
        websiteId,
        ownerId: userId,
        sectionId,
        status: "READY",
      },
      orderBy: { sortOrder: "asc" },
      select: ASSET_SELECT,
    });

    return privateJson({ assets: assets.map(withAssetVersion) });
  } catch (error) {
    console.error("Asset listing failed:", {
      name: error.name,
      message: error.message,
    });

    return privateJson(
      { message: "The uploaded images could not be retrieved." },
      500,
    );
  }
}
