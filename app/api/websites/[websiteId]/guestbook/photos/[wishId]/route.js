import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getImageResponse } from "@/lib/storage";
import { PRIVATE_NO_STORE_HEADERS, privateJson } from "@/lib/uploads";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return privateJson({ message: "You must sign in first." }, 401);
    }

    const { websiteId, wishId } = await params;

    if (!websiteId || !wishId) {
      return privateJson(
        { message: "A website ID and wish ID are required." },
        400,
      );
    }

    const wish = await prisma.giftWish.findFirst({
      where: {
        id: wishId,
        photoKey: { not: null },
        guestbook: {
          website: {
            id: websiteId,
            ownerId: userId,
          },
        },
      },
      select: {
        photoKey: true,
      },
    });

    if (!wish?.photoKey) {
      return privateJson({ message: "Guest photo not found." }, 404);
    }

    const imageResponse = await getImageResponse(
      wish.photoKey,
      PRIVATE_NO_STORE_HEADERS,
    );

    return (
      imageResponse ?? privateJson({ message: "Guest photo not found." }, 404)
    );
  } catch (error) {
    console.error("Owner guest photo retrieval failed:", {
      name: error.name,
      message: error.message,
    });

    return privateJson(
      { message: "The guest photo could not be retrieved." },
      500,
    );
  }
}
