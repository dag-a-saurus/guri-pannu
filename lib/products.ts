import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";

export const publicProductSelect = {
  id: true,
  name: true,
  nameHi: true,
  slug: true,
  image: true,
  price: true,
  stockStatus: true,
  createdAt: true,
  category: { select: { id: true, name: true, nameHi: true, slug: true } },
} satisfies Prisma.ProductSelect;

export type PublicProductCard = {
  id: string;
  name: string;
  nameHi: string | null;
  slug: string;
  image: string | null;
  price: string | null;
  inStock: boolean;
  createdAt: string;
  category: { id: string; name: string; nameHi: string | null; slug: string } | null;
};

type Row = Prisma.ProductGetPayload<{ select: typeof publicProductSelect }>;

export function toCard(p: Row): PublicProductCard {
  return {
    id: p.id,
    name: p.name,
    nameHi: p.nameHi,
    slug: p.slug,
    image: p.image,
    price: p.price ? p.price.toString() : null,
    inStock: p.stockStatus === "IN_STOCK",
    createdAt: p.createdAt.toISOString(),
    category: p.category,
  };
}

/** Active products only — inactive products are never shown publicly. */
export async function getPublicProducts(): Promise<PublicProductCard[]> {
  const rows = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    select: publicProductSelect,
    orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "asc" }],
  });
  return rows.map(toCard);
}

export async function getCategoriesWithCounts() {
  const cats = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: { where: { status: "ACTIVE" } } } },
      products: { where: { status: "ACTIVE", image: { not: null } }, select: { image: true }, take: 4, orderBy: { createdAt: "asc" } },
    },
  });
  return cats.map((c) => ({
    id: c.id,
    name: c.name,
    nameHi: c.nameHi,
    slug: c.slug,
    description: c.description,
    descriptionHi: c.descriptionHi,
    count: c._count.products,
    images: c.products.map((p) => p.image!).filter(Boolean),
  }));
}

export async function getCategoryNav() {
  return prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, nameHi: true, slug: true } });
}
export type CategoryNav = Awaited<ReturnType<typeof getCategoryNav>>[number];
