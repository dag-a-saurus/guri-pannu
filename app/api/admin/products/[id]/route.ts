import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { uniqueSlug } from "@/lib/slug";
import { deleteImage } from "@/lib/storage";
import { parseProductForm, saveUploads } from "@/lib/product-form";
import { quickUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

async function getOr404(id: string) {
  const p = await prisma.product.findUnique({ where: { id } });
  if (!p) throw new HttpError(404, "This product no longer exists. It may have been deleted.");
  return p;
}

/** Full edit (multipart form). */
export const PUT = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  const existing = await getOr404(id);
  const form = await parseProductForm(await req.formData());

  // Only keep additional images that actually belong to this product.
  const kept = form.keepAdditional.filter((u) => existing.additionalImages.includes(u));
  const { main, extra, written } = await saveUploads(form.mainImage, form.newAdditional);

  try {
    const slug =
      form.data.name === existing.name
        ? existing.slug
        : await uniqueSlug(form.data.name, async (s) => {
            const hit = await prisma.product.findUnique({ where: { slug: s }, select: { id: true } });
            return !!hit && hit.id !== id;
          });
    const image = main ?? (form.removeImage ? null : existing.image);
    const product = await prisma.product.update({
      where: { id },
      data: { ...form.data, slug, image, additionalImages: [...kept, ...extra] },
      select: { id: true, slug: true, name: true },
    });
    // Clean up files that are no longer used.
    const unused = [existing.image !== image ? existing.image : null, ...existing.additionalImages.filter((u) => !kept.includes(u))];
    await Promise.all(unused.map(deleteImage));
    revalidatePath("/", "layout");
    return ok({ ok: true, product });
  } catch (e) {
    await Promise.all(written.map(deleteImage));
    throw e;
  }
});

/** Quick updates from the product table: stock status, active status, quantity, price. */
export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  await getOr404(id);
  const data = quickUpdateSchema.parse(await req.json().catch(() => ({})));
  if (data.quantity === 0) data.stockStatus = "OUT_OF_STOCK";
  const product = await prisma.product.update({
    where: { id },
    data,
    select: { id: true, name: true, stockStatus: true, status: true, quantity: true, price: true, updatedAt: true },
  });
  revalidatePath("/", "layout");
  return ok({ ok: true, product: { ...product, price: product.price?.toString() ?? null } });
});

export const DELETE = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  const existing = await getOr404(id);
  await prisma.product.delete({ where: { id } });
  await Promise.all([existing.image, ...existing.additionalImages].map(deleteImage));
  revalidatePath("/", "layout");
  return ok({ ok: true });
});
