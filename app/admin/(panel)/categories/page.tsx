import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata = { title: "Categories" };

export default async function CategoriesAdminPage() {
  const cats = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return (
    <>
      <PageHeader title="Categories" description="Create, rename or remove product categories. Products appear under their category on the website." />
      <CategoryManager categories={cats.map((c) => ({ id: c.id, name: c.name, nameHi: c.nameHi ?? "", slug: c.slug, description: c.description ?? "", descriptionHi: c.descriptionHi ?? "", count: c._count.products }))} />
    </>
  );
}
