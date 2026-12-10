import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";

/**
 * Link-preview thumbnails (WhatsApp, Instagram, etc.) are square JPEGs:
 * WhatsApp shows link previews as a square crop and ignores images over
 * ~300 KB. BaseLayout emits og:image:width/height from this constant, so every
 * `ogImage` passed to it must come from `getOgImage()`.
 */
export const OG_IMAGE_SIZE = 800;

/** Builds the square preview JPEG and returns its URL path. */
export async function getOgImage(
  src: ImageMetadata,
  /** CSS object-position for the square crop. */
  position = "top",
): Promise<string> {
  const image = await getImage({
    src,
    width: OG_IMAGE_SIZE,
    height: OG_IMAGE_SIZE,
    fit: "cover",
    position,
    format: "jpg",
    quality: 80,
  });
  return image.src;
}
