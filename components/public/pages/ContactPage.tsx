import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/format";
import { loc, t, type Lang } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { alternates } from "./meta";

export function contactMetadata(lang: Lang): Metadata {
  const d = t(lang);
  return { title: d.contact.title, description: d.contact.metaDesc, alternates: alternates(lang, "/contact") };
}

export async function ContactPage({ searchParams, lang }: { searchParams: Promise<{ bulk?: string }>; lang: Lang }) {
  const d = t(lang);
  const [s, sp] = await Promise.all([getSettings(), searchParams]);
  const bulkProduct = sp.bulk ? await prisma.product.findFirst({ where: { slug: sp.bulk, status: "ACTIVE" }, select: { name: true, nameHi: true } }) : null;
  const bulkName = bulkProduct ? (lang === "hi" && bulkProduct.nameHi ? `${bulkProduct.nameHi} (${bulkProduct.name})` : bulkProduct.name) : null;
  const wa = whatsappLink(s.whatsappNumber, bulkName ? d.pdp.bulkMsg(bulkName) : d.home.waGeneral);
  const address = loc(lang, s.address, s.addressHi);
  const hours = loc(lang, s.businessHours, s.businessHoursHi);
  const items = [
    s.contactPhone && { icon: Phone, label: d.contact.phone, value: s.contactPhone, href: `tel:${s.contactPhone.replace(/\s/g, "")}` },
    s.contactEmail && { icon: Mail, label: d.contact.email, value: s.contactEmail, href: `mailto:${s.contactEmail}` },
    address && { icon: MapPin, label: d.contact.address, value: address },
    hours && { icon: Clock, label: d.contact.hours, value: hours },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href?: string }[];

  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">{d.contact.title}</h1>
        <p className="mt-3 text-slate-600">{bulkName ? d.contact.bulkSub(bulkName) : d.contact.sub}</p>
      </div>

      {wa && (
        <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-white sm:p-10">
          <h2 className="text-2xl font-bold text-white">{d.contact.waTitle}</h2>
          <p className="mt-2 text-brand-100">{d.contact.waText}</p>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-6 px-6 py-3 text-base"><WhatsAppIcon className="size-5" /> {d.contact.waBtn}</a>
        </div>
      )}

      {items.length > 0 ? (
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {items.map(({ icon: Icon, label, value, href }) => {
            const body = (
              <>
                <span className="rounded-xl bg-brand-50 p-2.5 text-brand-600"><Icon className="size-5" /></span>
                <div className="min-w-0">
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="mt-0.5 whitespace-pre-line break-words font-medium text-ink">{value}</p>
                </div>
              </>
            );
            return href ? (
              <a key={label} href={href} className="card flex items-start gap-4 p-5 transition hover:border-brand-200 hover:shadow-md">{body}</a>
            ) : (
              <div key={label} className="card flex items-start gap-4 p-5">{body}</div>
            );
          })}
        </div>
      ) : (
        !wa && <p className="mt-10 text-center text-slate-500">{d.contact.soon}</p>
      )}
    </div>
  );
}
