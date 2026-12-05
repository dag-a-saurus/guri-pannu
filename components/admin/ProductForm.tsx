"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, CheckCircle2, ImagePlus, Loader2, Save, Trash2, Upload, X, XCircle } from "lucide-react";
import clsx from "clsx";
import { api, ApiError } from "@/lib/client-api";
import { prepareImage, validateImageFile } from "@/lib/client-image";
import { Field, inputCls } from "./Field";

export type ProductFormValues = {
  id?: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  price: string;
  categoryId: string;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK";
  quantity: string;
  status: "ACTIVE" | "INACTIVE";
  image: string | null;
  additionalImages: string[];
};

const MAX_ADDITIONAL = 8;

type NewFile = { file: File; url: string };

export function ProductForm({ initial, categories }: { initial: ProductFormValues; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const isEdit = !!initial.id;
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [mainFile, setMainFile] = useState<NewFile | null>(null);
  const [removeMain, setRemoveMain] = useState(false);
  const [keepExtra, setKeepExtra] = useState<string[]>(initial.additionalImages);
  const [newExtra, setNewExtra] = useState<NewFile[]>([]);
  const [dirty, setDirty] = useState(false);
  const mainInput = useRef<HTMLInputElement>(null);
  const extraInput = useRef<HTMLInputElement>(null);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // Free preview URLs
  useEffect(() => () => {
    if (mainFile) URL.revokeObjectURL(mainFile.url);
  }, [mainFile]);

  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => {
    setV((s) => ({ ...s, [k]: val }));
    setErrors((e) => ({ ...e, [k]: "" }));
    setDirty(true);
  };

  function pickMain(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    const err = validateImageFile(f);
    if (err) return setErrors((e) => ({ ...e, image: err }));
    setMainFile({ file: f, url: URL.createObjectURL(f) });
    setRemoveMain(false);
    setErrors((e) => ({ ...e, image: "" }));
    setDirty(true);
  }

  function pickExtra(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_ADDITIONAL - keepExtra.length - newExtra.length;
    const list = Array.from(files);
    const bad = list.map(validateImageFile).find(Boolean);
    if (bad) setErrors((e) => ({ ...e, additionalImages: bad }));
    const ok = list.filter((f) => !validateImageFile(f));
    if (ok.length > room) toast.warning(`Only ${MAX_ADDITIONAL} additional images are allowed. ${ok.length - room} image(s) were not added.`);
    const added = ok.slice(0, Math.max(0, room)).map((file) => ({ file, url: URL.createObjectURL(file) }));
    setNewExtra((n) => [...n, ...added]);
    if (!bad) setErrors((e) => ({ ...e, additionalImages: "" }));
    setDirty(true);
  }

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (v.name.trim().length < 2) e.name = "Product name is required (at least 2 characters)";
    if (!v.categoryId) e.categoryId = "Please choose a category";
    const p = v.price.replace(/[₹,\s]/g, "");
    if (p !== "") {
      const n = Number(p);
      if (!Number.isFinite(n)) e.price = "Enter a valid price in rupees, e.g. 1250 or 1250.50";
      else if (n <= 0) e.price = "Price must be greater than ₹0. Leave it blank to show “Contact for Price”.";
      else if (!/^\d+(\.\d{1,2})?$/.test(p)) e.price = "Use at most 2 decimal places (paise).";
    }
    if (v.quantity.trim() !== "" && (!Number.isInteger(Number(v.quantity)) || Number(v.quantity) < 0)) e.quantity = "Quantity must be a whole number (0 or more).";
    return e;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.values(errs).some(Boolean)) {
      setErrors(errs);
      toast.error("Please correct the highlighted fields.");
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("name", v.name);
      fd.set("nameHi", v.nameHi);
      fd.set("description", v.description);
      fd.set("descriptionHi", v.descriptionHi);
      fd.set("price", v.price);
      fd.set("categoryId", v.categoryId);
      fd.set("stockStatus", v.stockStatus);
      fd.set("quantity", v.quantity);
      fd.set("status", v.status);
      if (mainFile) fd.set("image", await prepareImage(mainFile.file));
      if (removeMain) fd.set("removeImage", "1");
      fd.set("keepAdditional", JSON.stringify(keepExtra));
      for (const n of newExtra) fd.append("additionalImages", await prepareImage(n.file));

      const res = await api<{ product: { name: string } }>(isEdit ? `/api/admin/products/${initial.id}` : "/api/admin/products", isEdit ? "PUT" : "POST", fd);
      setDirty(false);
      toast.success(isEdit ? `“${res.product.name}” updated successfully` : `“${res.product.name}” added successfully. It is now on the website.`);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      const ae = err as ApiError;
      setErrors(ae.fieldErrors ?? {});
      toast.error(ae.message);
      setBusy(false);
    }
  }

  const mainPreview = mainFile?.url ?? (removeMain ? null : v.image);
  const qtyZeroInStock = v.quantity.trim() === "0" && v.stockStatus === "IN_STOCK";

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="card space-y-5 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Product details</h2>
          <Field label="Product Name" htmlFor="name" error={errors.name} required>
            <input id="name" value={v.name} onChange={(e) => set("name", e.target.value)} className={inputCls(errors.name)} placeholder="e.g. AI Gun Steel" maxLength={200} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Product Category" htmlFor="categoryId" error={errors.categoryId} required hint={<>Missing a category? <Link href="/admin/categories" className="text-brand-700 underline">Manage categories</Link></>}>
              <select id="categoryId" value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={inputCls(errors.categoryId)}>
                <option value="">Select a category…</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Product Price (₹ INR)" htmlFor="price" error={errors.price} hint="Leave blank to show “Contact for Price”.">
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-medium text-slate-500">₹</span>
                <input id="price" inputMode="decimal" value={v.price} onChange={(e) => set("price", e.target.value)} className={inputCls(errors.price) + " pl-8"} placeholder="Contact for Price" />
              </div>
            </Field>
          </div>
          <Field label="Product Description" htmlFor="description" error={errors.description}>
            <textarea id="description" rows={6} value={v.description} onChange={(e) => set("description", e.target.value)} className={inputCls(errors.description)} placeholder="Features, size, material, usage…" maxLength={5000} />
          </Field>
        </section>

        <section className="card space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold">Hindi website <span lang="hi" className="font-normal text-slate-500">(हिंदी)</span></h2>
            <p className="mt-0.5 text-sm text-slate-500">Shown on the Hindi version of the website. If left blank, the English text is shown there.</p>
          </div>
          <Field label="Product Name in Hindi" htmlFor="nameHi" error={errors.nameHi}>
            <input id="nameHi" lang="hi" value={v.nameHi} onChange={(e) => set("nameHi", e.target.value)} className={inputCls(errors.nameHi)} placeholder="जैसे: एआई गन स्टील" maxLength={250} />
          </Field>
          <Field label="Product Description in Hindi" htmlFor="descriptionHi" error={errors.descriptionHi}>
            <textarea id="descriptionHi" lang="hi" rows={4} value={v.descriptionHi} onChange={(e) => set("descriptionHi", e.target.value)} className={inputCls(errors.descriptionHi)} placeholder="विशेषताएँ, साइज़, उपयोग…" maxLength={5000} />
          </Field>
        </section>

        <section className="card space-y-5 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Images</h2>
          <div>
            <p className="label">Product Image <span className="font-normal text-slate-400">(main photo)</span></p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); pickMain(e.dataTransfer.files); }}
                className={clsx("relative flex aspect-square w-full max-w-[220px] items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-slate-50", errors.image ? "border-red-300" : "border-slate-300")}
              >
                {mainPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mainPreview} alt="Main product preview" className="size-full bg-white object-contain p-2" />
                ) : (
                  <button type="button" onClick={() => mainInput.current?.click()} className="flex flex-col items-center gap-2 p-4 text-center text-sm text-slate-500">
                    <ImagePlus className="size-8 text-slate-400" /> Tap to upload<br />or drag a photo here
                  </button>
                )}
              </div>
              <div className="flex flex-col justify-center gap-2">
                <button type="button" onClick={() => mainInput.current?.click()} className="btn-secondary"><Upload className="size-4" /> {mainPreview ? "Replace image" : "Upload image"}</button>
                <label className="btn-secondary sm:hidden">
                  <Camera className="size-4" /> Take photo
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { pickMain(e.target.files); e.target.value = ""; }} />
                </label>
                {mainPreview && (
                  <button type="button" onClick={() => { setMainFile(null); setRemoveMain(true); setDirty(true); }} className="btn-ghost text-red-600 hover:bg-red-50"><Trash2 className="size-4" /> Remove image</button>
                )}
                <p className="hint max-w-xs">JPG, PNG or WEBP up to 8 MB. Photos are automatically optimised for the website.</p>
              </div>
              <input ref={mainInput} type="file" accept="image/*" className="hidden" onChange={(e) => { pickMain(e.target.files); e.target.value = ""; }} />
            </div>
            {errors.image && <p className="field-error">{errors.image}</p>}
          </div>

          <div>
            <p className="label">Additional Product Images <span className="font-normal text-slate-400">(optional, up to {MAX_ADDITIONAL})</span></p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {keepExtra.map((src) => (
                <Thumb key={src} src={src} onRemove={() => { setKeepExtra((k) => k.filter((x) => x !== src)); setDirty(true); }} />
              ))}
              {newExtra.map((n) => (
                <Thumb key={n.url} src={n.url} isNew onRemove={() => { URL.revokeObjectURL(n.url); setNewExtra((list) => list.filter((x) => x !== n)); }} />
              ))}
              {keepExtra.length + newExtra.length < MAX_ADDITIONAL && (
                <button type="button" onClick={() => extraInput.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 hover:border-brand-400 hover:text-brand-700">
                  <ImagePlus className="size-6" /> Add images
                </button>
              )}
            </div>
            <input ref={extraInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { pickExtra(e.target.files); e.target.value = ""; }} />
            {errors.additionalImages && <p className="field-error">{errors.additionalImages}</p>}
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <section className="card space-y-5 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Stock availability <span className="text-red-500">*</span></h2>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Stock availability">
            {([["IN_STOCK", "In Stock", CheckCircle2, "border-emerald-500 bg-emerald-50 text-emerald-800"], ["OUT_OF_STOCK", "Out of Stock", XCircle, "border-red-500 bg-red-50 text-red-800"]] as const).map(([val, label, Icon, on]) => (
              <button
                key={val}
                type="button"
                role="radio"
                aria-checked={v.stockStatus === val}
                onClick={() => set("stockStatus", val)}
                className={clsx("flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-sm font-semibold transition", v.stockStatus === val ? on : "border-slate-200 text-slate-600 hover:border-slate-300")}
              >
                <Icon className="size-5" /> {label}
              </button>
            ))}
          </div>
          <Field label="Quantity Available" htmlFor="quantity" error={errors.quantity} hint={qtyZeroInStock ? <span className="text-amber-700">Quantity 0 will automatically mark this product Out of Stock.</span> : "Leave blank if you don't track quantity."}>
            <input id="quantity" type="number" inputMode="numeric" min={0} step={1} value={v.quantity} onChange={(e) => set("quantity", e.target.value)} className={inputCls(errors.quantity)} placeholder="Not tracked" />
          </Field>
        </section>

        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Product status</h2>
          <div className="space-y-2" role="radiogroup" aria-label="Product status">
            {([["ACTIVE", "Active", "Visible on the website"], ["INACTIVE", "Inactive", "Hidden from customers"]] as const).map(([val, label, desc]) => (
              <label key={val} className={clsx("flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition", v.status === val ? "border-brand-600 bg-brand-50/50" : "border-slate-200 hover:border-slate-300")}>
                <input type="radio" name="status" value={val} checked={v.status === val} onChange={() => set("status", val)} className="mt-1 accent-brand-600" />
                <span><span className="block text-sm font-semibold text-ink">{label}</span><span className="text-xs text-slate-500">{desc}</span></span>
              </label>
            ))}
          </div>
        </section>

        <div className="card sticky bottom-4 flex flex-col gap-2 p-4 shadow-lg lg:static lg:shadow-none">
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {busy ? (isEdit ? "Saving…" : "Adding…") : isEdit ? "Save Changes" : "Add Product"}
          </button>
          <Link href="/admin/products" className="btn-ghost w-full">Cancel</Link>
        </div>
      </div>
    </form>
  );
}

function Thumb({ src, onRemove, isNew }: { src: string; onRemove: () => void; isNew?: boolean }) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="size-full object-contain p-1" />
      {isNew && <span className="absolute bottom-1 left-1 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">New</span>}
      <button type="button" onClick={onRemove} aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-white/95 p-1 text-red-600 shadow ring-1 ring-slate-200 hover:bg-red-50">
        <X className="size-3.5" />
      </button>
    </div>
  );
}
