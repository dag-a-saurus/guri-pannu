import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "Edit Product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHeader
        title={`Edit: ${p.name}`}
        description={`Last updated ${timeAgo(p.updatedAt)}. Changes appear on the website as soon as you save.`}
        actions={p.status === "ACTIVE" ? <a href={`/products/${p.slug}`} target="_blank" rel="noopener" className="btn-secondary"><ExternalLink className="size-4" /> View on website</a> : undefined}
      />
      <ProductForm
        categories={categories}
        initial={{
          id: p.id,
          name: p.name,
          nameHi: p.nameHi ?? "",
          description: p.description ?? "",
          descriptionHi: p.descriptionHi ?? "",
          price: p.price?.toString() ?? "",
          categoryId: p.categoryId ?? "",
          stockStatus: p.stockStatus,
          quantity: p.quantity?.toString() ?? "",
          status: p.status,
          image: p.image,
          additionalImages: p.additionalImages,
        }}
      />
    </>
  );
}
