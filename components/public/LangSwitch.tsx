"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Languages } from "lucide-react";
import clsx from "clsx";
import { switchLangPath, t, type Lang } from "@/lib/i18n";

export function LangSwitch({ lang, className }: { lang: Lang; className?: string }) {
  const pathname = usePathname();
  const sp = useSearchParams();
  const to: Lang = lang === "en" ? "hi" : "en";
  const qs = sp.toString();
  const href = switchLangPath(pathname, to) + (qs ? `?${qs}` : "");
  return (
    <Link
      href={href}
      hrefLang={to}
      lang={to}
      onClick={() => { document.cookie = `lang=${to}; path=/; max-age=31536000; samesite=lax`; }}
      title={t(lang).switchLabel}
      aria-label={t(lang).switchLabel}
      className={clsx("inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700", className)}
    >
      <Languages className="size-4" /> {t(lang).switchTo}
    </Link>
  );
}
