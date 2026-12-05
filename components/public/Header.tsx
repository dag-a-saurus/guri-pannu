"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Lock, Menu, Search, X } from "lucide-react";
import clsx from "clsx";
import { loc, lp, t, type Lang } from "@/lib/i18n";
import type { CategoryNav } from "@/lib/products";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";

export function Header({ name, logo, categories, lang }: { name: string; logo: string | null; categories: CategoryNav[]; lang: Lang }) {
  const d = t(lang);
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(params.get("q") ?? "");

  useEffect(() => setOpen(false), [pathname, params]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = q.trim();
    router.push(lp(lang, "/products") + (v ? `?q=${encodeURIComponent(v)}` : ""));
    setOpen(false);
  }

  const nav = [
    { href: lp(lang, "/"), label: d.nav.home },
    { href: lp(lang, "/products"), label: d.nav.all },
  ];
  const home = lp(lang, "/");
  const active = (href: string) => (href === home ? pathname === home : pathname.startsWith(href));

  const search = (
    <form onSubmit={submit} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={d.search.placeholder}
        aria-label={d.search.placeholder}
        className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
      />
    </form>
  );

  return (
    <header className={clsx("sticky top-0 z-40 border-b border-slate-200/70", open ? "bg-white" : "bg-white/90 backdrop-blur-md")}>
      <div className="container-page flex h-16 items-center gap-3 lg:h-[72px] lg:gap-4">
        <div className="min-w-0 flex-1 lg:flex-none"><Logo name={name} logo={logo} href={home} /></div>

        <nav className="hidden items-center gap-1 lg:ml-4 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={clsx("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition", active(n.href) ? "text-brand-700" : "text-slate-600 hover:text-ink")}>
              {n.label}
            </Link>
          ))}
          <div className="group relative">
            <Link href={lp(lang, "/categories")} className={clsx("flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition", active(lp(lang, "/categories")) ? "text-brand-700" : "text-slate-600 hover:text-ink")}>
              {d.nav.categories} <ChevronDown className="size-4 transition group-hover:rotate-180" />
            </Link>
            <div className="invisible absolute left-0 top-full w-72 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="card p-2 shadow-xl">
                {categories.map((c) => (
                  <Link key={c.slug} href={lp(lang, `/categories/${c.slug}`)} className="block rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">{loc(lang, c.name, c.nameHi)}</Link>
                ))}
                <Link href={lp(lang, "/categories")} className="mt-1 block rounded-lg border-t border-slate-100 px-3 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-50">{d.nav.viewAllCats}</Link>
              </div>
            </div>
          </div>
          <Link href={lp(lang, "/contact")} className={clsx("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition", active(lp(lang, "/contact")) ? "text-brand-700" : "text-slate-600 hover:text-ink")}>{d.nav.contact}</Link>
        </nav>

        <div className="ml-auto hidden w-full max-w-xs md:block">{search}</div>
        <LangSwitch lang={lang} className="shrink-0" />
        <Link href="/admin/login" className="btn-ghost hidden px-3 lg:inline-flex" title={d.nav.adminLogin}><Lock className="size-4" /> {d.nav.admin}</Link>

        <button className="btn-ghost -mr-2 p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? d.menu.close : d.menu.open} aria-expanded={open}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      <div className="container-page pb-3 md:hidden">{search}</div>

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-white lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
            <div className="mb-2 md:hidden">{search}</div>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={clsx("rounded-xl px-4 py-3 text-base font-medium", active(n.href) ? "bg-brand-50 text-brand-700" : "text-slate-700")}>{n.label}</Link>
            ))}
            <p className="mt-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{d.nav.categories}</p>
            {categories.map((c) => (
              <Link key={c.slug} href={lp(lang, `/categories/${c.slug}`)} className="rounded-xl px-4 py-3 text-base text-slate-700">{loc(lang, c.name, c.nameHi)}</Link>
            ))}
            <Link href={lp(lang, "/contact")} className={clsx("mt-2 rounded-xl px-4 py-3 text-base font-medium", active(lp(lang, "/contact")) ? "bg-brand-50 text-brand-700" : "text-slate-700")}>{d.nav.contact}</Link>
            <Link href="/admin/login" className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-base font-medium text-slate-700"><Lock className="size-4" /> {d.nav.adminLogin}</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
