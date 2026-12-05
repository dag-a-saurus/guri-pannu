"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";

export function Pagination({ page, pageSize, total }: { page: number; pageSize: number; total: number }) {
  const pathname = usePathname();
  const sp = useSearchParams();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;
  const href = (p: number) => {
    const n = new URLSearchParams(sp.toString());
    if (p <= 1) n.delete("page"); else n.set("page", String(p));
    const s = n.toString();
    return s ? `${pathname}?${s}` : pathname;
  };
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-slate-600">Showing <b className="text-ink">{from}–{to}</b> of <b className="text-ink">{total}</b> products</p>
      {pages > 1 && (
        <nav className="flex items-center gap-1" aria-label="Pagination">
          <PageLink href={href(page - 1)} disabled={page <= 1} label="Previous page"><ChevronLeft className="size-4" /></PageLink>
          {nums.map((n, i) => (
            <span key={n} className="flex items-center gap-1">
              {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-slate-400">…</span>}
              <PageLink href={href(n)} active={n === page} label={`Page ${n}`}>{n}</PageLink>
            </span>
          ))}
          <PageLink href={href(page + 1)} disabled={page >= pages} label="Next page"><ChevronRight className="size-4" /></PageLink>
        </nav>
      )}
    </div>
  );
}

function PageLink({ href, children, active, disabled, label }: { href: string; children: React.ReactNode; active?: boolean; disabled?: boolean; label: string }) {
  const cls = clsx(
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-sm font-medium transition",
    active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    disabled && "pointer-events-none opacity-40"
  );
  return disabled ? <span className={cls} aria-disabled>{children}</span> : <Link href={href} scroll={false} className={cls} aria-label={label} aria-current={active ? "page" : undefined}>{children}</Link>;
}
