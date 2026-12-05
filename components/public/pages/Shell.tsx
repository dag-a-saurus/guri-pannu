import { Suspense } from "react";
import { getSettings } from "@/lib/settings";
import { getCategoryNav } from "@/lib/products";
import type { Lang } from "@/lib/i18n";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";

export async function PublicShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategoryNav()]);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <Suspense fallback={<div className="h-16 border-b border-slate-200" />}>
        <Header name={settings.businessName} logo={settings.businessLogo} categories={categories} lang={lang} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} lang={lang} />
    </div>
  );
}
