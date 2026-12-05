"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FolderPlus, Loader2, Pencil, Trash2, X } from "lucide-react";
import { api, ApiError } from "@/lib/client-api";
import { ConfirmDialog } from "./ConfirmDialog";
import { Field, inputCls } from "./Field";

type Cat = { id: string; name: string; nameHi: string; slug: string; description: string; descriptionHi: string; count: number };

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Cat | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [descriptionHi, setDescriptionHi] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Cat | null>(null);
  const [deleting, setDeleting] = useState(false);

  function startEdit(c: Cat) {
    setEditing(c); setName(c.name); setDescription(c.description); setNameHi(c.nameHi); setDescriptionHi(c.descriptionHi); setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function resetForm() { setEditing(null); setName(""); setDescription(""); setNameHi(""); setDescriptionHi(""); setErrors({}); }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setErrors({ name: "Category name is required (at least 2 characters)" });
    setBusy(true);
    try {
      if (editing) {
        await api(`/api/admin/categories/${editing.id}`, "PUT", { name, description, nameHi, descriptionHi });
        toast.success("Category updated");
      } else {
        await api("/api/admin/categories", "POST", { name, description, nameHi, descriptionHi });
        toast.success(`Category “${name.trim()}” created`);
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setErrors((err as ApiError).fieldErrors ?? {});
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/api/admin/categories/${toDelete.id}`, "DELETE");
      toast.success(`Category “${toDelete.name}” deleted`);
      if (editing?.id === toDelete.id) resetForm();
      setToDelete(null);
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message, { duration: 6000 });
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={save} noValidate className="card h-fit space-y-5 p-5 sm:p-6 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">{editing ? "Edit category" : "Add new category"}</h2>
          {editing && <button type="button" onClick={resetForm} className="btn-ghost p-1.5" aria-label="Cancel editing"><X className="size-4" /></button>}
        </div>
        <Field label="Category name" htmlFor="cat-name" error={errors.name} required>
          <input id="cat-name" value={name} onChange={(e) => { setName(e.target.value); setErrors({}); }} className={inputCls(errors.name)} maxLength={120} placeholder="e.g. Milking Equipment" />
        </Field>
        <Field label="Description" htmlFor="cat-desc" error={errors.description}>
          <textarea id="cat-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls(errors.description)} maxLength={1000} />
        </Field>
        <Field label="Category name in Hindi" htmlFor="cat-name-hi" error={errors.nameHi} hint="Shown on the Hindi website. Blank = English name.">
          <input id="cat-name-hi" lang="hi" value={nameHi} onChange={(e) => setNameHi(e.target.value)} className={inputCls(errors.nameHi)} maxLength={160} placeholder="जैसे: दूध निकालने के उपकरण" />
        </Field>
        <Field label="Description in Hindi" htmlFor="cat-desc-hi" error={errors.descriptionHi}>
          <textarea id="cat-desc-hi" lang="hi" rows={2} value={descriptionHi} onChange={(e) => setDescriptionHi(e.target.value)} className={inputCls(errors.descriptionHi)} maxLength={1000} />
        </Field>
        <div className="flex gap-2">
          <button disabled={busy} className="btn-primary flex-1">{busy ? <Loader2 className="size-4 animate-spin" /> : editing ? <Pencil className="size-4" /> : <FolderPlus className="size-4" />} {editing ? "Save changes" : "Add category"}</button>
          {editing && <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>}
        </div>
      </form>

      <div className="card overflow-hidden lg:col-span-3">
        <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-base font-semibold">All categories ({categories.length})</h2></div>
        {categories.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No categories yet. Add your first category.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {categories.map((c) => (
              <li key={c.id} className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center ${editing?.id === c.id ? "bg-brand-50/50" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{c.name}</p>
                  {c.nameHi && <p lang="hi" className="text-sm text-slate-600">{c.nameHi}</p>}
                  {c.description && <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{c.description}</p>}
                  <Link href={`/admin/products?category=${c.id}`} className="mt-1 inline-block text-xs font-medium text-brand-700 hover:underline">{c.count} product{c.count === 1 ? "" : "s"} →</Link>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(c)} className="btn-secondary px-3 py-1.5 text-xs"><Pencil className="size-3.5" /> Edit</button>
                  <button onClick={() => setToDelete(c)} className="btn px-3 py-1.5 text-xs text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-50"><Trash2 className="size-3.5" /> Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete category?"
        message={
          toDelete && toDelete.count > 0 ? (
            <>“{toDelete.name}” still has <b>{toDelete.count} product{toDelete.count === 1 ? "" : "s"}</b>. Move them to another category first — the category cannot be deleted while it has products.</>
          ) : (
            <>Are you sure you want to delete the category <b className="text-ink">“{toDelete?.name}”</b>?</>
          )
        }
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
