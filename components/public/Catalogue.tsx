"use client";

import { useEffect, useMemo, useState } from "react";
import { PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import clsx from "clsx";
import type { PublicProductCard } from "@/lib/products";
import type { Avail, CatalogueFilters, Sort } from "@/lib/catalogue-filters";
import { loc, t, type Lang } from "@/lib/i18n";
import { ProductCard } from "./ProductCard";

const SORTS: Sort[] = ["featured", "price-asc", "price-desc", "name-asc", "name-desc"];

export function Catalogue({
  products, categories, initial, lockedCategory, syncUrl = true, lang,
}: {
  products: PublicProductCard[];
  categories: { name: string; nameHi: string | null; slug: string }[];
  initial: CatalogueFilters;
  lockedCategory?: string;
  syncUrl?: boolean;
  lang: Lang;
}) {
  const d = t(lang);
  const [q, setQ] = useState(initial.q ?? "");
  const [category, setCategory] = useState(lockedCategory ?? initial.category ?? "all");
  const [availability, setAvailability] = useState<Avail>(initial.availability ?? "all");
  const [sort, setSort] = useState<Sort>(initial.sort ?? "featured");

  // Keep the URL shareable without reloading the page.
  useEffect(() => {
    if (!syncUrl) return;
    const url = new URL(window.location.href);
    const set = (k: string, v: string, def: string) => (v && v !== def ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    set("q", q.trim(), "");
    if (!lockedCategory) set("category", category, "all");
    set("availability", availability, "all");
    set("sort", sort, "featured");
    window.history.replaceState(window.history.state, "", url.pathname + url.search);
  }, [q, category, availability, sort, syncUrl, lockedCategory]);

  const filtered = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let list = products.filter((p) => {
      if (category !== "all" && p.category?.slug !== category) return false;
      if (availability === "in" && !p.inStock) return false;
      if (availability === "out" && p.inStock) return false;
      if (terms.length) {
        // Search matches both English and Hindi names
        const hay = `${p.name} ${p.nameHi ?? ""} ${p.category?.name ?? ""} ${p.category?.nameHi ?? ""}`.toLowerCase();
        if (!terms.every((x) => hay.includes(x))) return false;
      }
      return true;
    });
    const price = (p: PublicProductCard) => (p.price ? Number(p.price) : null);
    const name = (p: PublicProductCard) => loc(lang, p.name, p.nameHi);
    const byName = (a: PublicProductCard, b: PublicProductCard) => name(a).localeCompare(name(b), lang === "hi" ? "hi" : "en", { numeric: true });
    if (sort === "name-asc") list = [...list].sort(byName);
    if (sort === "name-desc") list = [...list].sort((a, b) => byName(b, a));
    if (sort === "price-asc" || sort === "price-desc") {
      const dir = sort === "price-asc" ? 1 : -1;
      // Products without a price ("Contact for Price") always go last.
      list = [...list].sort((a, b) => {
        const pa = price(a), pb = price(b);
        if (pa === null && pb === null) return byName(a, b);
        if (pa === null) return 1;
        if (pb === null) return -1;
        return (pa - pb) * dir || byName(a, b);
      });
    }
    return list;
  }, [products, q, category, availability, sort, lang]);

  const hasFilters = q.trim() !== "" || (!lockedCategory && category !== "all") || availability !== "all" || sort !== "featured";
  const reset = () => {
    setQ("");
    if (!lockedCategory) setCategory("all");
    setAvailability("all");
    setSort("featured");
  };

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) if (p.category) m.set(p.category.slug, (m.get(p.category.slug) ?? 0) + 1);
    return m;
  }, [products]);

  return (
    <div>
      <div className="card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.search.byName} aria-label={d.search.byName} className="input pl-10" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            {!lockedCategory && (
              <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label={d.catalogue.filterCat} className="input col-span-2 sm:w-56 lg:hidden">
                <option value="all">{d.catalogue.allCats}</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{loc(lang, c.name, c.nameHi)}</option>)}
              </select>
            )}
            <select value={availability} onChange={(e) => setAvailability(e.target.value as Avail)} aria-label={d.catalogue.filterAvail} className="input sm:w-44">
              <option value="all">{d.catalogue.allAvail}</option>
              <option value="in">{d.stock.in}</option>
              <option value="out">{d.stock.out}</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label={d.catalogue.sortLabel} className="input sm:w-52">
              {SORTS.map((s) => <option key={s} value={s}>{d.catalogue.sort[s]}</option>)}
            </select>
          </div>
        </div>

        {!lockedCategory && (
          <div className="scrollbar-none -mx-1 mt-3 hidden gap-2 overflow-x-auto px-1 lg:flex">
            <Chip active={category === "all"} onClick={() => setCategory("all")}>{d.catalogue.allProducts} <Count n={products.length} /></Chip>
            {categories.map((c) => (
              <Chip key={c.slug} active={category === c.slug} onClick={() => setCategory(c.slug)}>
                {loc(lang, c.name, c.nameHi)} <Count n={counts.get(c.slug) ?? 0} />
              </Chip>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 text-sm text-slate-600">
        <p aria-live="polite">{d.catalogue.showing(filtered.length, products.length)}</p>
        {hasFilters && (
          <button onClick={reset} className="inline-flex shrink-0 items-center gap-1 font-medium text-brand-700 hover:underline">
            <X className="size-4" /> {d.catalogue.clear}
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} lang={lang} />)}
        </div>
      ) : (
        <div className="card mt-4 flex flex-col items-center px-6 py-16 text-center">
          <div className="rounded-2xl bg-slate-100 p-4 text-slate-500"><PackageSearch className="size-8" /></div>
          <h3 className="mt-4 text-lg font-semibold">{d.catalogue.none}</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-600">{d.catalogue.noneHint}</p>
          {hasFilters && <button onClick={reset} className="btn-secondary mt-5"><SlidersHorizontal className="size-4" /> {d.catalogue.reset}</button>}
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
        active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50"
      )}
    >
      {children}
    </button>
  );
}

function Count({ n }: { n: number }) {
  return <span className="rounded-full bg-black/10 px-1.5 text-xs tabular-nums">{n}</span>;
}
