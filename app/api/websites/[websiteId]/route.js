import { DeleteObjectsCommand } from "@aws-sdk/client-s3";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { r2 } from "@/app/lib/r2";

export const runtime = "nodejs";

const DELETE_BATCH_SIZE = 1000;

function errorResponse(message, status) {
  return Response.json({ message }, { status });
}

async function deleteR2Objects(storageKeys) {
  const uniqueKeys = [...new Set(storageKeys)].filter(
    (key) => typeof key === "string" && key.length > 0,
  );

  for (
    let index = 0;
    index < uniqueKeys.length;
    index += DELETE_BATCH_SIZE
  ) {
    const batch = uniqueKeys.slice(
      index,
      index + DELETE_BATCH_SIZE,
    );

    const result = await r2.send(
      new DeleteObjectsCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Delete: {
          Objects: batch.map((key) => ({ Key: key })),
          Quiet: true,
        },
      }),
    );

    if (result.Errors?.length) {
      console.error("R2 website cleanup failed:", result.Errors);

      throw new Error("Some website images could not be deleted.");
    }
  }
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

    try {
      await deleteR2Objects(storageKeys);
    } catch (error) {
      console.error("Website image deletion failed:", {
        websiteId,
        message: error.message,
      });

      return errorResponse(
        "Some website images could not be deleted. Please try again.",
        502,
      );
    }

    await prisma.giftWebsite.delete({
      where: {
        id: websiteId,
      },
    });

    return Response.json({
      message: "Website deleted successfully.",
    });
  } catch (error) {
    console.error("Website deletion failed:", {
      message: error.message,
      code: error.code,
    });

    return errorResponse(
      "The website could not be deleted. Please try again.",
      500,
    );
  }
}