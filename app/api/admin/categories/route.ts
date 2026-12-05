import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { categorySchema } from "@/lib/validation";
import { uniqueSlug } from "@/lib/slug";

export const POST = handle(async (req: Request) => {
  await requireAdminApi(req);
  const data = categorySchema.parse(await req.json().catch(() => ({})));
  const dup = await prisma.category.findFirst({ where: { name: { equals: data.name, mode: "insensitive" } } });
  if (dup) throw new HttpError(409, "A category with this name already exists.", { name: "This category already exists" });
  const slug = await uniqueSlug(data.name, async (s) => !!(await prisma.category.findUnique({ where: { slug: s } })));
  const max = await prisma.category.aggregate({ _max: { sortOrder: true } });
  const category = await prisma.category.create({ data: { ...data, slug, sortOrder: (max._max.sortOrder ?? 0) + 1 } });
  revalidatePath("/", "layout");
  return ok({ ok: true, category }, 201);
});
