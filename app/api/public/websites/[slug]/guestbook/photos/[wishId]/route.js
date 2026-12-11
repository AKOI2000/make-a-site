import { prisma } from "@/lib/prisma";
import { getImageResponse } from "@/lib/storage";
import { PUBLIC_IMAGE_CACHE_HEADERS } from "@/lib/uploads";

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

    const imageResponse = await getImageResponse(
      wish.photoKey,
      PUBLIC_IMAGE_CACHE_HEADERS,
    );

    return (
      imageResponse ??
      Response.json({ message: "Guest photo not found." }, { status: 404 })
    );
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
