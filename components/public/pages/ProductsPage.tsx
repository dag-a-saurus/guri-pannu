import type { Metadata } from "next";
import { getCategoryNav, getPublicProducts } from "@/lib/products";
import { parseFilters } from "@/lib/catalogue-filters";
import { t, type Lang } from "@/lib/i18n";
import { Catalogue } from "@/components/public/Catalogue";
import { alternates } from "./meta";

export function productsMetadata(lang: Lang): Metadata {
  const d = t(lang);
  return { title: d.products.title, description: d.products.metaDesc, alternates: alternates(lang, "/products") };
}

export async function ProductsPage({ searchParams, lang }: { searchParams: Promise<Record<string, string | string[] | undefined>>; lang: Lang }) {
  const d = t(lang);
  const sp = await searchParams;
  const [products, categories] = await Promise.all([getPublicProducts(), getCategoryNav()]);
  const initial = parseFilters(sp);
  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">{d.products.title}</h1>
      <p className="mb-6 mt-2 text-slate-600">{d.products.sub}</p>
      {/* key: re-initialise filters when navigating here from the header search */}
      <Catalogue key={JSON.stringify(initial)} products={products} categories={categories} initial={initial} lang={lang} />
    </div>
  );
}
