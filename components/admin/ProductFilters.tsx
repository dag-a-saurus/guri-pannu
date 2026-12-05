"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Loader2, Search, X } from "lucide-react";

export function ProductFilters({ categories }: { categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) (v ? next.set(k, v) : next.delete(k));
    next.delete("page"); // reset to first page on any filter change
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  // Debounced live search
  useEffect(() => {
    if (q === (sp.get("q") ?? "")) return;
    const t = setTimeout(() => update({ q: q.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const active = ["q", "category", "stock", "status", "price"].some((k) => sp.get(k));

  return (
    <div className="card mb-4 p-3 sm:p-4">
      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          {pending ? (
            <Loader2 className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-brand-600" />
          ) : (
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          )}
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search products by name…" aria-label="Search products" className="input pl-10" />
        </div>
        <select aria-label="Filter by category" value={sp.get("category") ?? ""} onChange={(e) => update({ category: e.target.value })} className="input md:w-60">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select aria-label="Filter by stock status" value={sp.get("stock") ?? ""} onChange={(e) => update({ stock: e.target.value })} className="input md:w-44">
          <option value="">All stock status</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
        <select aria-label="Filter by product status" value={sp.get("status") ?? ""} onChange={(e) => update({ status: e.target.value })} className="input md:w-40">
          <option value="">Active & inactive</option>
          <option value="ACTIVE">Active only</option>
          <option value="INACTIVE">Inactive only</option>
        </select>
      </div>
      {active && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {sp.get("price") === "none" && <span className="badge-muted">Without price</span>}
          <button onClick={() => { setQ(""); startTransition(() => router.replace(pathname, { scroll: false })); }} className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline">
            <X className="size-4" /> Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
