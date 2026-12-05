import { randomBytes } from "crypto";
import sharp from "sharp";
import { prisma } from "./db";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic", "image/heif"]);

export class UploadError extends Error {}

const PREFIX = "/uploads/";

/** "/uploads/products/abc.webp" -> "products/abc.webp" (null for foreign URLs). */
export function keyFromUrl(url: string | null | undefined): string | null {
  if (!url || !url.startsWith(PREFIX)) return null;
  const key = url.slice(PREFIX.length);
  return /^[a-z]+\/[a-z0-9-]+\.webp$/.test(key) ? key : null;
}

/**
 * Validates, resizes (max 1600px) and stores an image as WebP in the database.
 * Returns the public URL path, e.g. /uploads/products/abc123.webp
 */
export async function saveImage(input: File | Buffer, folder: "products" | "branding"): Promise<string> {
  let buf: Buffer;
  if (Buffer.isBuffer(input)) {
    buf = input as Buffer;
  } else {
    input = input as File;
    if (input.size === 0) throw new UploadError("The selected image is empty.");
    if (input.size > MAX_UPLOAD_BYTES) throw new UploadError(`"${input.name}" is larger than 8 MB. Please choose a smaller image.`);
    if (input.type && !ALLOWED_TYPES.has(input.type)) throw new UploadError(`"${input.name}" is not a supported image (use JPG, PNG or WEBP).`);
    buf = Buffer.from(await input.arrayBuffer());
  }

  let out: Buffer;
  try {
    const img = sharp(buf, { failOn: "error" }).rotate(); // respect phone camera orientation
    const meta = await img.metadata();
    if (!meta.width || !meta.height) throw new Error("no dimensions");
    out = await img
      .resize({ width: folder === "branding" ? 512 : 1600, height: folder === "branding" ? 512 : 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new UploadError("The file could not be read as an image. Please upload a JPG, PNG or WEBP photo.");
  }

  const key = `${folder}/${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.webp`;
  await prisma.storedImage.create({ data: { key, mimeType: "image/webp", data: new Uint8Array(out) } });
  return PREFIX + key;
}

/** Deletes a previously uploaded image. Silently ignores missing images and foreign URLs. */
export async function deleteImage(url: string | null | undefined): Promise<void> {
  const key = keyFromUrl(url);
  if (!key) return;
  await prisma.storedImage.deleteMany({ where: { key } }).catch(() => undefined);
}
