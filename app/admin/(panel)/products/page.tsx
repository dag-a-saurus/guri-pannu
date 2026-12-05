import Link from "next/link";
import { Prisma } from "@prisma/client";
import { PackagePlus } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductFilters } from "@/components/admin/ProductFilters";
import { ProductTable, type AdminRow } from "@/components/admin/ProductTable";
import { Pagination } from "@/components/admin/Pagination";

export const metadata = { title: "Manage Products" };
const PAGE_SIZE = 15;

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.ProductWhereInput = {};
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { nameHi: { contains: q, mode: "insensitive" } }];
  if (sp.category) where.categoryId = sp.category === "none" ? null : sp.category;
  if (sp.stock === "IN_STOCK" || sp.stock === "OUT_OF_STOCK") where.stockStatus = sp.stock;
  if (sp.status === "ACTIVE" || sp.status === "INACTIVE") where.status = sp.status;
  if (sp.price === "none") where.price = null;

  const [total, rows, categories] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);

  const data: AdminRow[] = rows.map((p) => ({
    id: p.id,
    name: p.name,
    nameHi: p.nameHi,
    slug: p.slug,
    image: p.image,
    price: p.price?.toString() ?? null,
    category: p.category?.name ?? null,
    stockStatus: p.stockStatus,
    status: p.status,
    quantity: p.quantity,
  }));

  return (
    <>
      <PageHeader
        title="Manage Products"
        description="Edit details, switch stock availability or remove products. Changes appear on the website immediately."
        actions={<Link href="/admin/products/new" className="btn-primary"><PackagePlus className="size-4" /> Add Product</Link>}
      />
      <ProductFilters categories={categories} />
      <ProductTable rows={data} total={total} />
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
