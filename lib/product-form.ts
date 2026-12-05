import "server-only";
import { prisma } from "./db";
import { HttpError } from "./auth";
import { productSchema } from "./validation";
import { deleteImage, saveImage, UploadError } from "./storage";

export const MAX_ADDITIONAL_IMAGES = 8;

function files(fd: FormData, key: string): File[] {
  return fd.getAll(key).filter((v): v is File => typeof v === "object" && v !== null && "arrayBuffer" in v && (v as File).size > 0);
}

/** Parses & validates the multipart product form. Throws ZodError / HttpError. */
export async function parseProductForm(fd: FormData) {
  const data = productSchema.parse({
    name: fd.get("name") ?? "",
    nameHi: fd.get("nameHi") ?? "",
    description: fd.get("description") ?? "",
    descriptionHi: fd.get("descriptionHi") ?? "",
    price: fd.get("price") ?? "",
    categoryId: fd.get("categoryId") ?? "",
    stockStatus: fd.get("stockStatus") ?? "",
    quantity: fd.get("quantity") ?? "",
    status: fd.get("status") ?? "",
  });
  const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
  if (!category) throw new HttpError(422, "Please correct the highlighted fields.", { categoryId: "Please choose a valid category" });

  // Quantity 0 means nothing is available, so it cannot be "In Stock".
  if (data.quantity === 0) data.stockStatus = "OUT_OF_STOCK";

  let keepAdditional: string[] = [];
  try {
    const raw = fd.get("keepAdditional");
    keepAdditional = raw ? (JSON.parse(String(raw)) as unknown[]).filter((u): u is string => typeof u === "string") : [];
  } catch {
    keepAdditional = [];
  }

  const mainImage = files(fd, "image")[0] ?? null;
  const newAdditional = files(fd, "additionalImages");
  if (keepAdditional.length + newAdditional.length > MAX_ADDITIONAL_IMAGES) {
    throw new HttpError(422, `You can add up to ${MAX_ADDITIONAL_IMAGES} additional images.`, {
      additionalImages: `Maximum ${MAX_ADDITIONAL_IMAGES} additional images`,
    });
  }
  return { data, mainImage, newAdditional, keepAdditional, removeImage: fd.get("removeImage") === "1" };
}

/** Saves uploaded files; on any failure removes the ones already written. */
export async function saveUploads(mainImage: File | null, additional: File[]) {
  const written: string[] = [];
  try {
    const main = mainImage ? await saveImage(mainImage, "products") : null;
    if (main) written.push(main);
    const extra: string[] = [];
    for (const f of additional) {
      const url = await saveImage(f, "products");
      written.push(url);
      extra.push(url);
    }
    return { main, extra, written };
  } catch (e) {
    await Promise.all(written.map(deleteImage));
    if (e instanceof UploadError) {
      throw new HttpError(422, e.message, { [mainImage && written.length === 0 ? "image" : "additionalImages"]: e.message });
    }
    throw e;
  }
}
