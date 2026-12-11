import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteObjects } from "@/lib/storage";
import { revalidatePublicWebsite } from "@/lib/revalidate";

export const runtime = "nodejs";

function errorResponse(message, status) {
  return Response.json({ message }, { status });
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return errorResponse("You must be signed in.", 401);
    }

    const { websiteId } = await params;

    if (!websiteId) {
      return errorResponse("Website not found.", 404);
    }

    const website = await prisma.giftWebsite.findFirst({
      where: {
        id: websiteId,
        ownerId: userId,
      },
      select: {
        id: true,
        slug: true,
        assets: {
          select: {
            storageKey: true,
          },
        },
        guestbook: {
          select: {
            wishes: {
              select: {
                photoKey: true,
              },
            },
          },
        },
      },
    });

    if (!website) {
      return errorResponse("Website not found.", 404);
    }

    const assetKeys = website.assets.map(
      (asset) => asset.storageKey,
    );

    const guestPhotoKeys =
      website.guestbook?.wishes
        .map((wish) => wish.photoKey)
        .filter(Boolean) || [];

    const storageKeys = [
      ...assetKeys,
      ...guestPhotoKeys,
    ];

    // Delete the database records first: they are the source of truth.
    // Assets, the guestbook and its wishes are removed by cascade.
    // deleteMany re-checks ownership in the same statement and does not
    // read the row back.
    const { count } = await prisma.giftWebsite.deleteMany({
      where: {
        id: websiteId,
        ownerId: userId,
      },
    });

    if (count === 0) {
      return errorResponse("Website not found.", 404);
    }

    // Drop the cached public page now instead of after it expires.
    revalidatePublicWebsite(website.slug);

    // Then remove the stored images. A failure here only leaves unused
    // files behind; the website itself is already gone.
    try {
      await deleteObjects(storageKeys);
    } catch (error) {
      console.error(
        `Website image cleanup failed for ${websiteId}: ${error?.message}`,
      );
    }

    return Response.json({
      message: "Website deleted successfully.",
    });
  } catch (error) {
    // Logged as one string: some log pipelines drop object arguments.
    console.error(
      `Website deletion failed: ${error?.name}: ${error?.message} ` +
        `(code ${error?.code ?? "none"}) ${JSON.stringify(error?.meta ?? {})}\n` +
        `${error?.stack?.split("\n").slice(0, 8).join("\n")}`,
    );

    return errorResponse(
      "The website could not be deleted. Please try again.",
      500,
    );
  }
}