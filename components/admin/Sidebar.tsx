"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, PlusCircle, Settings, X } from "lucide-react";
import clsx from "clsx";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, exact: true },
  { href: "/admin/products/new", label: "Add Product", icon: PlusCircle, exact: true },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export async function logout(reason?: "idle") {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  window.location.href = reason === "idle" ? "/admin/login?expired=1" : "/admin/login";
}

export function Sidebar({ businessName, adminName, adminEmail }: { businessName: string; adminName: string; adminEmail: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href || (href === "/admin/products" && /^\/admin\/products\/[^/]+\/edit/.test(pathname)) : pathname.startsWith(href);

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-brand-500 font-display text-sm font-bold text-white">{businessName.charAt(0)}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{businessName}</p>
          <p className="text-xs text-brand-200/70">Admin Dashboard</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin">
        {NAV.map(({ href, label, icon: Icon, exact }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              isActive(href, exact) ? "bg-white/10 text-white" : "text-brand-100/70 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon className="size-[18px]" /> {label}
          </Link>
        ))}
        <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-100/70 transition hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-[18px]" /> View Website
        </a>
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-medium text-white">{adminName}</p>
          <p className="truncate text-xs text-brand-200/70">{adminEmail}</p>
        </div>
        <button onClick={() => logout()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-100/80 transition hover:bg-red-500/15 hover:text-red-200">
          <LogOut className="size-[18px]" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-brand-950 lg:block">{content}</aside>

      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:hidden">
        <button onClick={() => setOpen(true)} className="btn-ghost -ml-2 p-2" aria-label="Open menu"><Menu className="size-6" /></button>
        <p className="truncate font-semibold text-ink">{businessName} · Admin</p>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-brand-950 shadow-2xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-lg p-1.5 text-white/70 hover:bg-white/10" aria-label="Close menu"><X className="size-5" /></button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
