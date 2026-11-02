import { prisma } from "@/lib/prisma";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET(request, { params }) {
  try {
    const { slug, wishId } = await params;

    if (!slug || !wishId) {
      return Response.json(
        { message: "A website slug and wish ID are required." },
        { status: 400 },
      );
    }

    const wish = await prisma.giftWish.findFirst({
      where: {
        id: wishId,
        photoKey: {
          not: null,
        },
        guestbook: {
          website: {
            slug,
            status: "PUBLISHED",
          },
        },
      },
      select: {
        photoKey: true,
      },
    });

    if (!wish?.photoKey) {
      return Response.json(
        { message: "Guest photo not found." },
        { status: 404 },
      );
    }

    const { env } = await getCloudflareContext({ async: true });
    const obj = await env.R2_ASSETS.get(wish.photoKey);

    if (!obj) {
      return Response.json(
        { message: "Guest photo not found." },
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
    console.error("Public guest photo retrieval failed:", {
      name: error.name,
      message: error.message,
      code: error.code,
      status: error.$metadata?.httpStatusCode,
    });

    return Response.json(
      { message: "The guest photo could not be retrieved." },
      { status: 500 },
    );
  }
}
