import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { uniqueSlug } from "@/lib/slug";
import { deleteImage } from "@/lib/storage";
import { parseProductForm, saveUploads } from "@/lib/product-form";

export const runtime = "nodejs";

export const POST = handle(async (req: Request) => {
  await requireAdminApi(req);
  const form = await parseProductForm(await req.formData());
  const { main, extra, written } = await saveUploads(form.mainImage, form.newAdditional);
  try {
    const slug = await uniqueSlug(form.data.name, async (s) => !!(await prisma.product.findUnique({ where: { slug: s }, select: { id: true } })));
    const product = await prisma.product.create({
      data: { ...form.data, slug, image: main, additionalImages: extra },
      select: { id: true, slug: true, name: true },
    });
    revalidatePath("/", "layout");
    return ok({ ok: true, product }, 201);
  } catch (e) {
    await Promise.all(written.map(deleteImage));
    throw e;
  }
});
