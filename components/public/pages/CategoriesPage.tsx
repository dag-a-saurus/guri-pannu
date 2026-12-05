import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCategoriesWithCounts, publicProductSelect, toCard } from "@/lib/products";
import { parseFilters } from "@/lib/catalogue-filters";
import { loc, lp, t, type Lang } from "@/lib/i18n";
import { Catalogue } from "@/components/public/Catalogue";
import { CategoryTiles } from "@/components/public/CategoryTiles";
import { alternates } from "./meta";

export function categoriesMetadata(lang: Lang): Metadata {
  const d = t(lang);
  return { title: d.cats.title, description: d.cats.metaDesc, alternates: alternates(lang, "/categories") };
}

export async function CategoriesPage({ lang }: { lang: Lang }) {
  const d = t(lang);
  const categories = await getCategoriesWithCounts();
  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">{d.cats.title}</h1>
      <p className="mt-2 text-slate-600">{d.cats.sub}</p>
      {categories.length ? <CategoryTiles categories={categories} lang={lang} /> : <p className="mt-8 text-slate-500">{d.cats.none}</p>}
    </div>
  );
}

export async function categoryMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c) return { title: t(lang).notFound.title };
  const name = loc(lang, c.name, c.nameHi);
  return { title: name, description: loc(lang, c.description, c.descriptionHi) ?? name, alternates: alternates(lang, `/categories/${c.slug}`) };
}

export async function CategoryPage({ params, searchParams, lang }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>>; lang: Lang }) {
  const d = t(lang);
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const products = (
    await prisma.product.findMany({ where: { status: "ACTIVE", categoryId: category.id }, select: publicProductSelect, orderBy: { createdAt: "asc" } })
  ).map(toCard);
  const description = loc(lang, category.description, category.descriptionHi);

  return (
    <div className="container-page py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-slate-500">
        <Link href={lp(lang, "/")} className="hover:text-ink">{d.nav.home}</Link><ChevronRight className="size-4" />
        <Link href={lp(lang, "/categories")} className="hover:text-ink">{d.cats.title}</Link>
      </nav>
      <h1 className="text-3xl font-bold sm:text-4xl">{loc(lang, category.name, category.nameHi)}</h1>
      {description && <p className="mt-2 max-w-3xl text-slate-600">{description}</p>}
      <div className="mt-6">
        <Catalogue products={products} categories={[]} initial={parseFilters(sp)} lockedCategory={category.slug} lang={lang} />
      </div>
    </div>
  );
}
