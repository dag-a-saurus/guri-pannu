import Link from "next/link";
import { SearchX } from "lucide-react";
import { lp, t, type Lang } from "@/lib/i18n";

export function NotFoundContent({ lang }: { lang: Lang }) {
  const d = t(lang);
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <div className="mb-5 rounded-2xl bg-brand-50 p-4 text-brand-600"><SearchX className="size-8" /></div>
      <h1 className="text-2xl font-bold sm:text-3xl">{d.notFound.title}</h1>
      <p className="mt-2 max-w-md text-slate-600">{d.notFound.text}</p>
      <Link href={lp(lang, "/products")} className="btn-primary mt-6">{d.notFound.cta}</Link>
    </div>
  );
}
