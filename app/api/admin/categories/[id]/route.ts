import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { categorySchema } from "@/lib/validation";
import { uniqueSlug } from "@/lib/slug";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "This category no longer exists.");
  const data = categorySchema.parse(await req.json().catch(() => ({})));
  const dup = await prisma.category.findFirst({ where: { name: { equals: data.name, mode: "insensitive" }, NOT: { id } } });
  if (dup) throw new HttpError(409, "A category with this name already exists.", { name: "This category already exists" });
  const slug =
    data.name === existing.name
      ? existing.slug
      : await uniqueSlug(data.name, async (s) => {
          const hit = await prisma.category.findUnique({ where: { slug: s } });
          return !!hit && hit.id !== id;
        });
  const category = await prisma.category.update({ where: { id }, data: { ...data, slug } });
  revalidatePath("/", "layout");
  return ok({ ok: true, category });
});

export const DELETE = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new HttpError(
      409,
      `This category still has ${count} product${count === 1 ? "" : "s"}. Move ${count === 1 ? "it" : "them"} to another category or delete ${count === 1 ? "it" : "them"} first.`
    );
  }
  await prisma.category.delete({ where: { id } });
  revalidatePath("/", "layout");
  return ok({ ok: true });
});
