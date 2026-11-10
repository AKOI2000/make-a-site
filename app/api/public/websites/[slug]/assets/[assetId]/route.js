
import { GetObjectCommand } from "@aws-sdk/client-s3";

import { prisma } from "@/lib/prisma";
import { r2 } from "@/app/lib/r2";

function getRequestedSection(request) {
  const url = new URL(request.url);
  const values = url.searchParams.getAll("sectionId");

  if (values.length > 1) {
    return {
      sectionId: null,
      error: "Provide at most one section ID.",
    };
  }

  if (values.length === 0) {
    return { sectionId: null, error: null };
  }

  const sectionId = values[0]?.trim();

  if (!sectionId || sectionId.length > 100) {
    return {
      sectionId: null,
      error: "A valid section ID is required.",
    };
  }

  return { sectionId, error: null };
}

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

function getImageResponseBody(body) {
  if (typeof body?.transformToWebStream === "function") {
    return body.transformToWebStream();
  }

  return body;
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

    if (!asset) {
      return Response.json(
        { message: "Image not found." },
        { status: 404 },
      );
    }

    const result = await r2.send(
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: asset.storageKey,
      }),
    );

    if (!result.Body) {
      return Response.json(
        { message: "Image not found." },
        { status: 404 },
      );
    }

    const headers = new Headers({
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
      "Content-Type": result.ContentType?.startsWith("image/")
        ? result.ContentType
        : "image/webp",
    });

    if (result.ContentLength !== undefined) {
      headers.set("Content-Length", String(result.ContentLength));
    }

    if (result.ETag) {
      headers.set("ETag", result.ETag);
    }

    return new Response(getImageResponseBody(result.Body), {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Public image retrieval failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
      status: error.$metadata?.httpStatusCode,
    });

    return Response.json(
      { message: "The image could not be retrieved." },
      { status: 500 },
    );
  }
}
