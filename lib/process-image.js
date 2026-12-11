import { getCloudflareContext } from "@opennextjs/cloudflare";

// Photos show at up to about 850px wide, so 1600px on the longest side stays
// sharp on high-density screens at roughly half the bytes of 2000px.
export const MAX_IMAGE_SIZE = 1600;
const DEFAULT_QUALITY = 80;

export async function toWebp(inputBuffer, { width = MAX_IMAGE_SIZE, quality = DEFAULT_QUALITY } = {}) {
  const { env } = await getCloudflareContext({ async: true });

  if (env?.IMAGES) {
    const transformed = await env.IMAGES.input(new Blob([inputBuffer]).stream()).transform({
      // Both bounds, as with sharp below: caps the longest side, so tall
      // photos are not left larger than wide ones.
      width,
      height: width,
      fit: "scale-down",
    }).output({
      format: "image/webp",
      quality,
    });

    const arrayBuffer = await transformed.response().arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  const sharp = (await import("sharp")).default;
  return sharp(inputBuffer)
    .rotate()
    .resize({
      width,
      height: width,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toBuffer();
}
