import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Settings } from "@/lib/settings";
import type { CategoryNav } from "@/lib/products";
import { loc, lp, t, type Lang } from "@/lib/i18n";
import { Logo } from "./Logo";

export function Footer({ settings, categories, lang }: { settings: Settings; categories: CategoryNav[]; lang: Lang }) {
  const d = t(lang);
  const tagline = loc(lang, settings.tagline, settings.taglineHi);
  const address = loc(lang, settings.address, settings.addressHi);
  return (
    <footer className="mt-20 bg-brand-950 text-brand-100/80">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo name={settings.businessName} logo={settings.businessLogo} light href={lp(lang, "/")} />
          {tagline && <p className="mt-4 max-w-sm text-sm leading-relaxed">{tagline}</p>}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">{d.footer.categories}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}><Link href={lp(lang, `/categories/${c.slug}`)} className="hover:text-white">{loc(lang, c.name, c.nameHi)}</Link></li>
            ))}
            <li><Link href={lp(lang, "/products")} className="hover:text-white">{d.nav.all}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">{d.footer.contact}</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {settings.contactPhone && (
              <li><a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="flex gap-2.5 hover:text-white"><Phone className="mt-0.5 size-4 shrink-0" />{settings.contactPhone}</a></li>
            )}
            {settings.contactEmail && (
              <li><a href={`mailto:${settings.contactEmail}`} className="flex gap-2.5 break-all hover:text-white"><Mail className="mt-0.5 size-4 shrink-0" />{settings.contactEmail}</a></li>
            )}
            {address && <li className="flex gap-2.5 whitespace-pre-line"><MapPin className="mt-0.5 size-4 shrink-0" />{address}</li>}
            <li><Link href={lp(lang, "/contact")} className="font-medium text-white underline-offset-4 hover:underline">{d.footer.contactUs}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.businessName}. {d.footer.rights}</p>
          <p>{d.footer.note}</p>
        </div>
      </div>
    </footer>
  );
}
