import { prisma } from "@/lib/prisma";
import { getCloudflareContext } from "@opennextjs/cloudflare";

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

  const sectionId = values[0].trim();

  if (!sectionId || sectionId.length > 100) {
    return {
      sectionId: null,
      error: "A valid section ID is required.",
    };
  }

  return { sectionId, error: null };
}

export async function GET(request, { params }) {
  try {
    const { slug, assetId } = await params;
    const { sectionId, error } = getRequestedSection(request);

    if (error) {
      return Response.json(
        { message: error },
        { status: 400 },
      );
    }

    const asset = await prisma.giftAsset.findFirst({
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
        sectionId: true,
      },
    });

    if (!asset) {
      const fallbackAsset = await prisma.giftAsset.findFirst({
        where: {
          id: assetId,
          status: "READY",
          website: {
            slug,
            status: "PUBLISHED",
          },
        },
        select: {
          storageKey: true,
          sectionId: true,
        },
      });

      if (!fallbackAsset) {
        return Response.json(
          { message: "Image not found." },
          { status: 404 },
        );
      }
    }

    const resolvedAsset = asset ?? (await prisma.giftAsset.findFirst({
      where: {
        id: assetId,
        status: "READY",
        website: {
          slug,
          status: "PUBLISHED",
        },
      },
      select: {
        storageKey: true,
        sectionId: true,
      },
    }));

    if (!resolvedAsset) {
      return Response.json(
        { message: "Image not found." },
        { status: 404 },
      );
    }

    const { env } = await getCloudflareContext({ async: true });
    const obj = await env.R2_ASSETS.get(resolvedAsset.storageKey);

    if (!obj) {
      return Response.json(
        { message: "Image not found." },
        { status: 404 },
      );
    }

    const headers = new Headers({
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    });

    obj.writeHttpMetadata(headers);

    const contentType = headers.get("Content-Type");
    if (!contentType || !contentType.startsWith("image/")) {
      headers.set("Content-Type", "image/webp");
    }

    return new Response(obj.body, {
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
