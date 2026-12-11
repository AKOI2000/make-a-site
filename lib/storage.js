import { getCloudflareContext } from "@opennextjs/cloudflare";

// All image storage goes through the R2_ASSETS Worker binding
// (bucket "make-a-site-assets", see wrangler.jsonc). No access keys needed.

const DELETE_BATCH_SIZE = 1000;

async function getBucket() {
  const { env } = await getCloudflareContext({ async: true });

  if (!env?.R2_ASSETS) {
    throw new Error("The R2_ASSETS storage binding is not configured.");
  }

  return env.R2_ASSETS;
}

export async function putWebpImage(key, buffer) {
  const bucket = await getBucket();

  await bucket.put(key, buffer, {
    httpMetadata: {
      contentType: "image/webp",
    },
  });
}

export async function deleteObjects(keys) {
  const uniqueKeys = [...new Set(keys)].filter(
    (key) => typeof key === "string" && key.length > 0,
  );

  if (uniqueKeys.length === 0) return;

  const bucket = await getBucket();

  for (let index = 0; index < uniqueKeys.length; index += DELETE_BATCH_SIZE) {
    await bucket.delete(uniqueKeys.slice(index, index + DELETE_BATCH_SIZE));
  }
}

// For cleanup paths where a failed delete should be logged, not surfaced.
export async function deleteObjectQuietly(key, context = "Storage cleanup") {
  if (!key) return;

  try {
    await deleteObjects([key]);
  } catch (error) {
    console.error(`${context} failed:`, {
      name: error.name,
      message: error.message,
    });
  }
}

/**
 * Streams an image from storage. Returns null when the object is missing.
 * `headers` carries the caller's caching policy.
 */
export async function getImageResponse(key, headers = {}) {
  const bucket = await getBucket();
  const object = await bucket.get(key);

  if (!object) return null;

  const responseHeaders = new Headers(headers);
  object.writeHttpMetadata(responseHeaders);

  if (!responseHeaders.get("Content-Type")?.startsWith("image/")) {
    responseHeaders.set("Content-Type", "image/webp");
  }

  responseHeaders.set("X-Content-Type-Options", "nosniff");
  responseHeaders.set("Content-Length", String(object.size));
  responseHeaders.set("ETag", object.httpEtag);

  return new Response(object.body, {
    status: 200,
    headers: responseHeaders,
  });
}
