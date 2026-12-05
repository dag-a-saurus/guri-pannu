import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where: { status: "ACTIVE" }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
  ]);
  const pages: { path: string; lastModified?: Date; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/products", priority: 0.9 },
    { path: "/categories", priority: 0.7 },
    { path: "/contact", priority: 0.5 },
    ...categories.map((c) => ({ path: `/categories/${c.slug}`, lastModified: c.updatedAt, priority: 0.8 })),
    ...products.map((p) => ({ path: `/products/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
  ];
  // Every page in English and Hindi, with hreflang alternates
  return pages.flatMap(({ path, lastModified, priority }) => {
    const en = `${base}${path}`;
    const hi = `${base}${path === "/" ? "/hi" : `/hi${path}`}`;
    const alternates = { languages: { en, hi } };
    return [
      { url: en, lastModified, priority, alternates },
      { url: hi, lastModified, priority, alternates },
    ];
  });
}
