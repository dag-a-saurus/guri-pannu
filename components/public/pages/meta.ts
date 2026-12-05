import type { Metadata } from "next";
import { lp, type Lang } from "@/lib/i18n";

/** canonical + hreflang alternates for a page that exists in both languages */
export function alternates(lang: Lang, path: string): Metadata["alternates"] {
  return { canonical: lp(lang, path), languages: { en: path, hi: lp("hi", path), "x-default": path } };
}
