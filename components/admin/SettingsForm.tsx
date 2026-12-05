"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import { api, ApiError } from "@/lib/client-api";
import { validateImageFile } from "@/lib/client-image";
import { normalizeWhatsapp, whatsappLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Field, inputCls } from "./Field";

type Values = {
  businessName: string; tagline: string; taglineHi: string; addressHi: string; businessHoursHi: string; whatsappNumber: string; contactPhone: string; contactEmail: string;
  address: string; businessHours: string; businessLogo: string | null;
};

export function SettingsForm({ initial }: { initial: Values }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [logo, setLogo] = useState<{ file: File; url: string } | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const set = (k: keyof Values, val: string) => { setV((s) => ({ ...s, [k]: val })); setErrors((e) => ({ ...e, [k]: "" })); };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (v.businessName.trim().length < 2) return setErrors({ businessName: "Business name is required" });
    if (v.whatsappNumber.trim() && !normalizeWhatsapp(v.whatsappNumber)) {
      return setErrors({ whatsappNumber: "Enter a valid WhatsApp number with country code, e.g. +91 98765 43210" });
    }
    setBusy(true);
    try {
      const fd = new FormData();
      for (const k of ["businessName", "tagline", "taglineHi", "whatsappNumber", "contactPhone", "contactEmail", "address", "addressHi", "businessHours", "businessHoursHi"] as const) fd.set(k, v[k]);
      if (logo) fd.set("logo", logo.file);
      if (removeLogo) fd.set("removeLogo", "1");
      const res = await api<{ settings: Values }>("/api/admin/settings", "PUT", fd);
      setV((s) => ({ ...s, businessLogo: res.settings.businessLogo, whatsappNumber: res.settings.whatsappNumber ?? "" }));
      setLogo(null); setRemoveLogo(false);
      toast.success("Settings saved. The website has been updated.");
      router.refresh();
    } catch (err) {
      setErrors((err as ApiError).fieldErrors ?? {});
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const logoSrc = logo?.url ?? (removeLogo ? null : v.businessLogo);
  const testLink = whatsappLink(v.whatsappNumber, "Hello, this is a test message from the website settings.");

  return (
    <form onSubmit={submit} noValidate className="card space-y-6 p-5 sm:p-6">
      <section className="space-y-5">
        <h2 className="text-base font-semibold">Business details</h2>
        <div>
          <p className="label">Business logo <span className="font-normal text-slate-400">(optional)</span></p>
          <div className="flex items-center gap-4">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {logoSrc ? <img src={logoSrc} alt="Logo preview" className="size-full object-contain p-1" /> : <ImagePlus className="size-7 text-slate-400" />}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => input.current?.click()} className="btn-secondary">{logoSrc ? "Change logo" : "Upload logo"}</button>
              {logoSrc && <button type="button" onClick={() => { setLogo(null); setRemoveLogo(true); }} className="btn-ghost text-red-600"><Trash2 className="size-4" /> Remove</button>}
            </div>
            <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => {
              const f = e.target.files?.[0]; e.target.value = "";
              if (!f) return;
              const err = validateImageFile(f);
              if (err) return setErrors((x) => ({ ...x, logo: err }));
              setLogo({ file: f, url: URL.createObjectURL(f) }); setRemoveLogo(false); setErrors((x) => ({ ...x, logo: "" }));
            }} />
          </div>
          {errors.logo ? <p className="field-error">{errors.logo}</p> : <p className="hint">Square image works best. Shown in the website header and footer.</p>}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Business name" htmlFor="businessName" error={errors.businessName} required>
            <input id="businessName" value={v.businessName} onChange={(e) => set("businessName", e.target.value)} className={inputCls(errors.businessName)} maxLength={150} />
          </Field>
          <Field label="Tagline" htmlFor="tagline" error={errors.tagline} hint="Short line shown on the homepage.">
            <input id="tagline" value={v.tagline} onChange={(e) => set("tagline", e.target.value)} className={inputCls(errors.tagline)} maxLength={250} />
          </Field>
        </div>
      </section>

      <section className="space-y-5 border-t border-slate-100 pt-6">
        <h2 className="text-base font-semibold">Contact & enquiries</h2>
        <Field
          label="WhatsApp number"
          htmlFor="whatsappNumber"
          error={errors.whatsappNumber}
          hint={<>Customers' “Enquire on WhatsApp” messages go to this number. Include country code, e.g. +91 98765 43210.{testLink && <> <a href={testLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-whatsapp-dark underline"><WhatsAppIcon className="size-3.5" />Test link</a></>}</>}
        >
          <input id="whatsappNumber" type="tel" inputMode="tel" value={v.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} className={inputCls(errors.whatsappNumber)} placeholder="+91 98765 43210" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Business phone number" htmlFor="contactPhone" error={errors.contactPhone}>
            <input id="contactPhone" type="tel" inputMode="tel" value={v.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} className={inputCls(errors.contactPhone)} placeholder="+91 98765 43210" />
          </Field>
          <Field label="Business email" htmlFor="contactEmail" error={errors.contactEmail}>
            <input id="contactEmail" type="email" value={v.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} className={inputCls(errors.contactEmail)} placeholder="sales@yourbusiness.com" />
          </Field>
        </div>
        <Field label="Address" htmlFor="address" error={errors.address}>
          <textarea id="address" rows={3} value={v.address} onChange={(e) => set("address", e.target.value)} className={inputCls(errors.address)} />
        </Field>
        <Field label="Business hours" htmlFor="businessHours" error={errors.businessHours}>
          <input id="businessHours" value={v.businessHours} onChange={(e) => set("businessHours", e.target.value)} className={inputCls(errors.businessHours)} placeholder="Mon–Sat, 9:00 AM – 7:00 PM" />
        </Field>
      </section>

      <section className="space-y-5 border-t border-slate-100 pt-6">
        <div>
          <h2 className="text-base font-semibold">Hindi website <span lang="hi" className="font-normal text-slate-500">(हिंदी)</span></h2>
          <p className="mt-0.5 text-sm text-slate-500">Shown on the Hindi version of the website (/hi). Leave blank to show the English text.</p>
        </div>
        <Field label="Tagline in Hindi" htmlFor="taglineHi" error={errors.taglineHi}>
          <input id="taglineHi" lang="hi" value={v.taglineHi} onChange={(e) => set("taglineHi", e.target.value)} className={inputCls(errors.taglineHi)} maxLength={300} />
        </Field>
        <Field label="Address in Hindi" htmlFor="addressHi" error={errors.addressHi}>
          <textarea id="addressHi" lang="hi" rows={3} value={v.addressHi} onChange={(e) => set("addressHi", e.target.value)} className={inputCls(errors.addressHi)} />
        </Field>
        <Field label="Business hours in Hindi" htmlFor="businessHoursHi" error={errors.businessHoursHi}>
          <input id="businessHoursHi" lang="hi" value={v.businessHoursHi} onChange={(e) => set("businessHoursHi", e.target.value)} className={inputCls(errors.businessHoursHi)} placeholder="सोम–शनि, सुबह 9 – शाम 7" />
        </Field>
      </section>

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <button disabled={busy} className="btn-primary px-6">{busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save settings</button>
      </div>
    </form>
  );
}
