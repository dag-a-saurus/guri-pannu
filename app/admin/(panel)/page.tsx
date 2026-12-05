import Link from "next/link";
import { CheckCircle2, FolderTree, IndianRupee, Package, PackagePlus, ListChecks, XCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { priceLabel, timeAgo } from "@/lib/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { StockBadge } from "@/components/ui/StockBadge";
import { PageHeader } from "@/components/admin/PageHeader";

export const metadata = { title: "Dashboard" };

const listSelect = { id: true, name: true, image: true, price: true, stockStatus: true, status: true, createdAt: true, updatedAt: true } as const;

export default async function DashboardPage() {
  const [total, inStock, outOfStock, noPrice, inactive, recentAdded, recentUpdated] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { stockStatus: "IN_STOCK" } }),
    prisma.product.count({ where: { stockStatus: "OUT_OF_STOCK" } }),
    prisma.product.count({ where: { price: null } }),
    prisma.product.count({ where: { status: "INACTIVE" } }),
    prisma.product.findMany({ select: listSelect, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.product.findMany({ select: listSelect, orderBy: { updatedAt: "desc" }, take: 5 }),
  ]);

  const cards = [
    { label: "Total Products", value: total, icon: Package, tone: "bg-brand-50 text-brand-700", href: "/admin/products", sub: inactive ? `${inactive} inactive (hidden)` : "All visible" },
    { label: "Products In Stock", value: inStock, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700", href: "/admin/products?stock=IN_STOCK" },
    { label: "Products Out of Stock", value: outOfStock, icon: XCircle, tone: "bg-red-50 text-red-700", href: "/admin/products?stock=OUT_OF_STOCK" },
    { label: "Products Without Prices", value: noPrice, icon: IndianRupee, tone: "bg-amber-50 text-amber-700", href: "/admin/products?price=none", sub: "Shown as “Contact for Price”" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Overview of your product catalogue and stock." actions={<Link href="/admin/products/new" className="btn-primary"><PackagePlus className="size-4" /> Add New Product</Link>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone, href, sub }) => (
          <Link key={label} href={href} className="card group p-4 transition hover:border-brand-200 hover:shadow-md sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-slate-600">{label}</p>
              <span className={`rounded-xl p-2 ${tone}`}><Icon className="size-5" /></span>
            </div>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
            {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
          </Link>
        ))}
      </div>

      <section className="mt-6">
        <h2 className="mb-3 text-base font-semibold">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: "/admin/products/new", label: "Add New Product", desc: "Create a product with photos & price", icon: PackagePlus },
            { href: "/admin/products", label: "Manage Products", desc: "Edit, update stock or delete", icon: ListChecks },
            { href: "/admin/categories", label: "Manage Categories", desc: "Create, rename or remove categories", icon: FolderTree },
          ].map(({ href, label, desc, icon: Icon }) => (
            <Link key={href} href={href} className="card flex items-center gap-4 p-4 transition hover:border-brand-300 hover:bg-brand-50/40">
              <span className="rounded-xl bg-brand-600 p-2.5 text-white"><Icon className="size-5" /></span>
              <div><p className="font-semibold text-ink">{label}</p><p className="text-sm text-slate-500">{desc}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <RecentList title="Recently Added Products" items={recentAdded} when="createdAt" />
        <RecentList title="Recently Updated Products" items={recentUpdated} when="updatedAt" />
      </div>
    </>
  );
}

type Item = { id: string; name: string; image: string | null; price: { toString(): string } | null; stockStatus: string; status: string; createdAt: Date; updatedAt: Date };

function RecentList({ title, items, when }: { title: string; items: Item[]; when: "createdAt" | "updatedAt" }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-semibold">{title}</h2>
        <Link href="/admin/products" className="text-sm font-medium text-brand-700 hover:underline">View all</Link>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">No products yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/products/${p.id}/edit`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50">
                <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5"><ProductImage src={p.image} alt={p.name} size="sm" /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                  <p className="text-xs text-slate-500">{priceLabel(p.price?.toString())} · {when === "createdAt" ? "added" : "updated"} {timeAgo(p[when])}</p>
                </div>
                {p.status === "INACTIVE" ? <span className="badge-muted">Inactive</span> : <StockBadge inStock={p.stockStatus === "IN_STOCK"} />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
