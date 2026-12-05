"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Loader2, PackageSearch, Pencil, Trash2 } from "lucide-react";
import clsx from "clsx";
import { api, ApiError } from "@/lib/client-api";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { ConfirmDialog } from "./ConfirmDialog";

export type AdminRow = {
  id: string; name: string; nameHi: string | null; slug: string; image: string | null; price: string | null; category: string | null;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK"; status: "ACTIVE" | "INACTIVE"; quantity: number | null;
};

export function ProductTable({ rows: initialRows, total }: { rows: AdminRow[]; total: number }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [prevInitial, setPrevInitial] = useState(initialRows);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [toDelete, setToDelete] = useState<AdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Sync when the server sends a new page of rows (filters / pagination / refresh)
  if (prevInitial !== initialRows) {
    setPrevInitial(initialRows);
    setRows(initialRows);
  }

  async function patch(row: AdminRow, changes: Partial<Pick<AdminRow, "stockStatus" | "status" | "quantity" | "price">>, success: string) {
    const before = row;
    setBusy((b) => ({ ...b, [row.id]: true }));
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, ...changes } : r))); // optimistic
    try {
      const res = await api<{ product: AdminRow }>(`/api/admin/products/${row.id}`, "PATCH", changes);
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, stockStatus: res.product.stockStatus, status: res.product.status, quantity: res.product.quantity, price: res.product.price } : r)));
      if (changes.quantity === 0 && before.stockStatus === "IN_STOCK") toast.success(`${row.name}: quantity 0 – marked Out of Stock`);
      else toast.success(success);
      router.refresh();
    } catch (e) {
      setRows((rs) => rs.map((r) => (r.id === row.id ? before : r)));
      toast.error((e as ApiError).fieldErrors?.quantity || (e as ApiError).fieldErrors?.price || (e as Error).message);
    } finally {
      setBusy((b) => ({ ...b, [row.id]: false }));
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/api/admin/products/${toDelete.id}`, "DELETE");
      setRows((rs) => rs.filter((r) => r.id !== toDelete.id));
      toast.success(`“${toDelete.name}” was deleted`);
      setToDelete(null);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  }

  if (total === 0 || rows.length === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <div className="rounded-2xl bg-slate-100 p-4 text-slate-500"><PackageSearch className="size-8" /></div>
        <h3 className="mt-4 text-lg font-semibold">No products found</h3>
        <p className="mt-1 text-sm text-slate-600">Try changing the search or filters, or add a new product.</p>
        <Link href="/admin/products/new" className="btn-primary mt-5">Add Product</Link>
      </div>
    );
  }

  return (
    <>
      {/* Desktop / tablet table */}
      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Product Image</th>
              <th className="px-4 py-3">Product Name</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock Status</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Visible</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id} className={clsx("transition hover:bg-slate-50/60", r.status === "INACTIVE" && "bg-slate-50/50")}>
                <td className="px-4 py-3">
                  <div className="size-14 overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5"><ProductImage src={r.image} alt={r.name} size="sm" /></div>
                </td>
                <td className="max-w-[260px] px-4 py-3">
                  <Link href={`/admin/products/${r.id}/edit`} className="font-semibold text-ink hover:text-brand-700">{r.name}</Link>
                  {r.nameHi && <p lang="hi" className="truncate text-xs text-slate-600">{r.nameHi}</p>}
                  <p className="mt-0.5 truncate text-xs text-slate-500">{r.category ?? "No category"}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3"><PriceInput row={r} busy={!!busy[r.id]} onSave={(p) => patch(r, { price: p }, p ? `Price of ${r.name} set to ${formatPrice(p)}` : `${r.name} now shows “Contact for Price”`)} /></td>
                <td className="px-4 py-3"><StockToggle row={r} busy={!!busy[r.id]} onChange={(s) => patch(r, { stockStatus: s }, `${r.name} marked ${s === "IN_STOCK" ? "In Stock" : "Out of Stock"}`)} /></td>
                <td className="px-4 py-3"><QuantityInput row={r} busy={!!busy[r.id]} onSave={(q) => patch(r, { quantity: q }, `Quantity updated for ${r.name}`)} /></td>
                <td className="px-4 py-3"><ActiveToggle row={r} busy={!!busy[r.id]} onChange={(s) => patch(r, { status: s }, s === "ACTIVE" ? `${r.name} is now visible on the website` : `${r.name} is now hidden from the website`)} /></td>
                <td className="px-4 py-3"><Actions row={r} onDelete={() => setToDelete(r)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-3 md:hidden">
        {rows.map((r) => (
          <li key={r.id} className="card p-4">
            <div className="flex gap-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5"><ProductImage src={r.image} alt={r.name} size="sm" /></div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/${r.id}/edit`} className="font-semibold text-ink">{r.name}</Link>
                <p className="text-xs text-slate-500">{r.category ?? "No category"}</p>
                <div className="mt-1.5"><PriceInput row={r} busy={!!busy[r.id]} onSave={(p) => patch(r, { price: p }, p ? `Price of ${r.name} set to ${formatPrice(p)}` : `${r.name} now shows “Contact for Price”`)} /></div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div><p className="mb-1 text-xs text-slate-500">Stock</p><StockToggle row={r} busy={!!busy[r.id]} onChange={(s) => patch(r, { stockStatus: s }, `${r.name} marked ${s === "IN_STOCK" ? "In Stock" : "Out of Stock"}`)} /></div>
              <div><p className="mb-1 text-xs text-slate-500">Visible on website</p><ActiveToggle row={r} busy={!!busy[r.id]} onChange={(s) => patch(r, { status: s }, s === "ACTIVE" ? `${r.name} is now visible` : `${r.name} is now hidden`)} /></div>
              <div><p className="mb-1 text-xs text-slate-500">Quantity</p><QuantityInput row={r} busy={!!busy[r.id]} onSave={(q) => patch(r, { quantity: q }, `Quantity updated for ${r.name}`)} /></div>
              <div className="flex items-end justify-end"><Actions row={r} onDelete={() => setToDelete(r)} /></div>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete product?"
        message={<>Are you sure you want to delete this product?<br /><b className="text-ink">{toDelete?.name}</b> will be removed from the website and cannot be recovered.</>}
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}

function StockToggle({ row, busy, onChange }: { row: AdminRow; busy: boolean; onChange: (s: AdminRow["stockStatus"]) => void }) {
  const inStock = row.stockStatus === "IN_STOCK";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={inStock}
      aria-label={`Stock status for ${row.name}: ${inStock ? "In Stock" : "Out of Stock"}. Click to change.`}
      disabled={busy}
      onClick={() => onChange(inStock ? "OUT_OF_STOCK" : "IN_STOCK")}
      className={clsx(
        "group inline-flex items-center gap-2 whitespace-nowrap rounded-full py-1 pl-1 pr-3 text-xs font-semibold ring-1 ring-inset transition disabled:opacity-60",
        inStock ? "bg-emerald-50 text-emerald-700 ring-emerald-600/25 hover:bg-emerald-100" : "bg-red-50 text-red-700 ring-red-600/25 hover:bg-red-100"
      )}
      title="Click to change stock status"
    >
      <span className={clsx("relative h-5 w-9 rounded-full transition", inStock ? "bg-emerald-500" : "bg-red-400")}>
        <span className={clsx("absolute top-0.5 size-4 rounded-full bg-white shadow transition-all", inStock ? "left-[18px]" : "left-0.5")} />
      </span>
      {busy ? <Loader2 className="size-3.5 animate-spin" /> : inStock ? "In Stock" : "Out of Stock"}
    </button>
  );
}

function ActiveToggle({ row, busy, onChange }: { row: AdminRow; busy: boolean; onChange: (s: AdminRow["status"]) => void }) {
  const active = row.status === "ACTIVE";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={`${row.name} is ${active ? "Active (visible)" : "Inactive (hidden)"}. Click to change.`}
      disabled={busy}
      onClick={() => onChange(active ? "INACTIVE" : "ACTIVE")}
      className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-600 disabled:opacity-60"
    >
      <span className={clsx("relative h-5 w-9 rounded-full transition", active ? "bg-brand-600" : "bg-slate-300")}>
        <span className={clsx("absolute top-0.5 size-4 rounded-full bg-white shadow transition-all", active ? "left-[18px]" : "left-0.5")} />
      </span>
      {active ? "Active" : "Inactive"}
    </button>
  );
}

function QuantityInput({ row, busy, onSave }: { row: AdminRow; busy: boolean; onSave: (q: number | null) => void }) {
  const [value, setValue] = useState(row.quantity?.toString() ?? "");
  const [prev, setPrev] = useState(row.quantity);
  if (prev !== row.quantity) { setPrev(row.quantity); setValue(row.quantity?.toString() ?? ""); }

  function commit() {
    const v = value.trim();
    const q = v === "" ? null : Number(v);
    if (q === row.quantity) return;
    if (q !== null && (!Number.isInteger(q) || q < 0)) {
      toast.error("Quantity must be a whole number (0 or more).");
      setValue(row.quantity?.toString() ?? "");
      return;
    }
    onSave(q);
  }

  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      step={1}
      value={value}
      disabled={busy}
      placeholder="—"
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      aria-label={`Quantity for ${row.name}`}
      title="Type a number and press Enter to save"
      className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-sm tabular-nums outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
    />
  );
}

function PriceInput({ row, busy, onSave }: { row: AdminRow; busy: boolean; onSave: (p: string | null) => void }) {
  const [value, setValue] = useState(row.price ?? "");
  const [prev, setPrev] = useState(row.price);
  if (prev !== row.price) { setPrev(row.price); setValue(row.price ?? ""); }

  function commit() {
    const v = value.replace(/[₹,\s]/g, "");
    const next = v === "" ? null : v;
    if (next === row.price || (next !== null && row.price !== null && Number(next) === Number(row.price))) return;
    if (next !== null && (!/^\d+(\.\d{1,2})?$/.test(next) || Number(next) <= 0)) {
      toast.error("Enter a valid price above ₹0 (up to 2 decimals), or leave it blank for “Contact for Price”.");
      setValue(row.price ?? "");
      return;
    }
    onSave(next);
  }

  return (
    <div className="relative w-28">
      <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-sm text-slate-500">₹</span>
      <input
        inputMode="decimal"
        value={value}
        disabled={busy}
        placeholder="Add price"
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        aria-label={`Price for ${row.name}`}
        title="Type the price and press Enter to save. Leave blank for “Contact for Price”."
        className={clsx(
          "w-full rounded-lg border py-1.5 pl-6 pr-2 text-sm font-semibold tabular-nums outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20",
          row.price ? "border-slate-200 text-ink" : "border-amber-300 bg-amber-50/60 placeholder:font-medium placeholder:text-amber-700"
        )}
      />
    </div>
  );
}

function Actions({ row, onDelete }: { row: AdminRow; onDelete: () => void }) {
  return (
    <div className="flex items-center justify-end gap-1.5">
      {row.status === "ACTIVE" && (
        <a href={`/products/${row.slug}`} target="_blank" rel="noopener" className="btn-ghost p-2" title="View on website" aria-label={`View ${row.name} on website`}>
          <ExternalLink className="size-4" />
        </a>
      )}
      <Link href={`/admin/products/${row.id}/edit`} className="btn-secondary px-3 py-1.5 text-xs" aria-label={`Edit ${row.name}`}>
        <Pencil className="size-3.5" /> Edit
      </Link>
      <button onClick={onDelete} className="btn px-3 py-1.5 text-xs text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-50" aria-label={`Delete ${row.name}`}>
        <Trash2 className="size-3.5" /> Delete
      </button>
    </div>
  );
}
