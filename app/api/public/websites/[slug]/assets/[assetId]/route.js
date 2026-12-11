import { prisma } from "@/lib/prisma";
import { getImageResponse } from "@/lib/storage";
import {
  PUBLIC_IMAGE_CACHE_HEADERS,
  getRequestedSection,
} from "@/lib/uploads";

async function findPublishedAsset(slug, assetId, sectionId) {
  return prisma.giftAsset.findFirst({
    where: {
      id: assetId,
      status: "READY",
      website: {
        slug,
        status: "PUBLISHED",
      },
      ...(sectionId ? { sectionId } : {}),
    },
    select: {
      storageKey: true,
    },
  });
}

export async function GET(request, { params }) {
  try {
    const { slug, assetId } = await params;
    const { sectionId, error } = getRequestedSection(request);

    if (error) {
      return Response.json({ message: error }, { status: 400 });
    }

    let asset = await findPublishedAsset(slug, assetId, sectionId);

    // If a section ID was supplied, fall back to the asset ID
    // only after the section-specific lookup fails.
    if (!asset && sectionId) {
      asset = await findPublishedAsset(slug, assetId, null);
    }

    const imageResponse = asset
      ? await getImageResponse(asset.storageKey, PUBLIC_IMAGE_CACHE_HEADERS)
      : null;

    return (
      imageResponse ??
      Response.json({ message: "Image not found." }, { status: 404 })
    );
  } catch (error) {
    console.error("Public image retrieval failed:", {
      name: error.name,
      message: error.message,
    });

    return Response.json(
      { message: "The image could not be retrieved." },
      { status: 500 },
    );
  }
}
