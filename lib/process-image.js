import { getCloudflareContext } from "@opennextjs/cloudflare";

const DEFAULT_QUALITY = 85;

export async function toWebp(inputBuffer, { width = 2000, quality = DEFAULT_QUALITY } = {}) {
  const { env } = await getCloudflareContext({ async: true });

  if (env?.IMAGES) {
    const transformed = await env.IMAGES.input(new Blob([inputBuffer]).stream()).transform({
      width,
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
