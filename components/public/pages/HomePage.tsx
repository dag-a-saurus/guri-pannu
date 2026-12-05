import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MessageCircle, Truck } from "lucide-react";
import { getCategoriesWithCounts, getPublicProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { parseFilters } from "@/lib/catalogue-filters";
import { whatsappLink } from "@/lib/format";
import { loc, lp, t, type Lang } from "@/lib/i18n";
import { Catalogue } from "@/components/public/Catalogue";
import { CategoryTiles } from "@/components/public/CategoryTiles";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { alternates } from "./meta";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function homeMetadata(lang: Lang): Promise<Metadata> {
  const s = await getSettings();
  const d = t(lang);
  return {
    title: { absolute: `${s.businessName} – ${d.meta.titleSuffix}` },
    description: loc(lang, s.tagline, s.taglineHi) || d.meta.defaultDesc,
    alternates: alternates(lang, "/"),
  };
}

export async function HomePage({ searchParams, lang }: { searchParams: SP; lang: Lang }) {
  const d = t(lang);
  const [products, categories, settings, sp] = await Promise.all([getPublicProducts(), getCategoriesWithCounts(), getSettings(), searchParams]);
  const inStock = products.filter((p) => p.inStock).length;
  const wa = whatsappLink(settings.whatsappNumber, d.home.waGeneral);
  const tagline = loc(lang, settings.tagline, settings.taglineHi);
  const icons = [BadgeCheck, Truck, MessageCircle];

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-brand-50/80 via-white to-white">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-brand-200/30 blur-3xl" />
        <div className="container-page relative py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
              <span className="size-1.5 rounded-full bg-brand-500" /> {d.home.badge(products.length, inStock)}
            </span>
            <h1 className={`mt-5 text-3xl font-extrabold sm:text-5xl lg:text-[56px] ${lang === "hi" ? "leading-[1.3]" : "leading-[1.1]"}`}>
              {d.home.h1a}<span className="text-brand-600">{d.home.h1b}</span>{d.home.h1c}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {tagline ? tagline.replace(/[.!।]?\s*$/, lang === "hi" ? "।" : ".") + " " : ""}{d.home.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={lp(lang, "/products")} className="btn-primary px-5 py-3 text-[15px]">{d.home.browse} <ArrowRight className="size-4" /></Link>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp px-5 py-3 text-[15px]"><WhatsAppIcon className="size-5" /> {d.home.waCta}</a>
              ) : (
                <Link href={lp(lang, "/contact")} className="btn-secondary px-5 py-3 text-[15px]">{d.home.contact}</Link>
              )}
            </div>
          </div>
          <dl className="mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {d.home.features.map(([title, desc], i) => {
              const Icon = icons[i];
              return (
                <div key={title} className="flex items-start gap-3">
                  <span className="rounded-xl bg-white p-2 text-brand-600 shadow-sm ring-1 ring-slate-200/70"><Icon className="size-5" /></span>
                  <div><dt className="text-sm font-semibold text-ink">{title}</dt><dd className="text-sm text-slate-500">{desc}</dd></div>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      <section className="container-page pt-12 sm:pt-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{d.home.shopByCat}</h2>
            <p className="mt-1 text-slate-600">{d.home.shopByCatSub}</p>
          </div>
          <Link href={lp(lang, "/categories")} className="hidden whitespace-nowrap text-sm font-semibold text-brand-700 hover:underline sm:block">{d.home.allCats}</Link>
        </div>
        <CategoryTiles categories={categories} lang={lang} />
      </section>

      <section id="products" className="container-page scroll-mt-24 pt-14 sm:pt-20">
        <h2 className="text-2xl font-bold sm:text-3xl">{d.home.ourProducts}</h2>
        <p className="mb-6 mt-1 text-slate-600">{d.home.ourProductsSub}</p>
        <Catalogue products={products} categories={categories} initial={parseFilters(sp)} lang={lang} />
      </section>
    </>
  );
}
