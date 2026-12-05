import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { loc, lp, t, type Lang } from "@/lib/i18n";

type Cat = { id: string; name: string; nameHi: string | null; slug: string; count: number; images: string[] };

export function CategoryTiles({ categories, lang }: { categories: Cat[]; lang: Lang }) {
  const d = t(lang);
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((c) => (
        <Link key={c.id} href={lp(lang, `/categories/${c.slug}`)} className="group card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg sm:p-5">
          <div className="grid size-20 shrink-0 grid-cols-2 gap-1 overflow-hidden rounded-xl bg-brand-50 p-1.5">
            {c.images.length > 0 ? (
              c.images.slice(0, 4).map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" loading="lazy" className="size-full rounded-md bg-white object-contain" />
              ))
            ) : (
              <span className="col-span-2 row-span-2 flex items-center justify-center text-brand-600"><Layers className="size-8" strokeWidth={1.6} /></span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-sans text-base font-semibold leading-snug text-ink">{loc(lang, c.name, c.nameHi)}</h3>
            <p className="mt-1 text-sm text-slate-500">{d.cats.count(c.count)}</p>
          </div>
          <ArrowUpRight className="size-5 shrink-0 text-slate-400 transition group-hover:text-brand-600" />
        </Link>
      ))}
    </div>
  );
}
