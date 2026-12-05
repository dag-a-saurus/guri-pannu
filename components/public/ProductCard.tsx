import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { PublicProductCard } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { loc, lp, t, type Lang } from "@/lib/i18n";
import { ProductImage } from "@/components/ui/ProductImage";
import { StockBadge } from "@/components/ui/StockBadge";

export function ProductCard({ p, priority, lang }: { p: PublicProductCard; priority?: boolean; lang: Lang }) {
  const d = t(lang);
  const price = formatPrice(p.price);
  const name = loc(lang, p.name, p.nameHi);
  return (
    <Link
      href={lp(lang, `/products/${p.slug}`)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_12px_30px_-12px_rgba(15,73,56,0.25)]"
    >
      <div className="relative aspect-square overflow-hidden border-b border-slate-100 bg-white">
        <div className="h-full w-full p-3 transition duration-300 group-hover:scale-[1.03] sm:p-5">
          <ProductImage src={p.image} alt={name} priority={priority} dim={!p.inStock} className="rounded-lg" soonLabel={d.img.soon} />
        </div>
        <StockBadge inStock={p.inStock} lang={lang} className="absolute left-2.5 top-2.5 shadow-sm sm:left-3 sm:top-3" />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className={clsx("font-display leading-tight", price ? "text-lg font-extrabold text-ink sm:text-2xl" : "text-sm font-bold text-brand-700 sm:text-base")}>
          {price ?? d.price.contact}
        </p>
        <h3 className="mt-1.5 line-clamp-2 min-h-[2.5em] font-sans text-sm font-semibold leading-snug text-slate-800 sm:text-[15px]">{name}</h3>
        {p.category && <p className="mt-1 truncate text-[11px] font-medium uppercase tracking-wide text-brand-600 sm:text-xs">{loc(lang, p.category.name, p.category.nameHi)}</p>}
        <span className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white sm:text-sm">
          {d.card.view} <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
