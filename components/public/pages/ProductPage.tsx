import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AlertTriangle, Boxes, ChevronRight, Mail, MessageSquare, Phone, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatPrice, whatsappLink } from "@/lib/format";
import { publicProductSelect, toCard } from "@/lib/products";
import { loc, lp, t, type Lang } from "@/lib/i18n";
import { Gallery } from "@/components/public/Gallery";
import { ProductCard } from "@/components/public/ProductCard";
import { StockBadge } from "@/components/ui/StockBadge";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { alternates } from "./meta";

const getProduct = cache((slug: string) =>
  prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: { category: { select: { id: true, name: true, nameHi: true, slug: true } } },
  })
);

export async function productMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const d = t(lang);
  const p = await getProduct(slug);
  if (!p) return { title: d.notFound.title };
  const name = loc(lang, p.name, p.nameHi);
  const price = formatPrice(p.price?.toString());
  const desc = loc(lang, p.description, p.descriptionHi);
  const description =
    (desc?.slice(0, 155) || `${name}${p.category ? ` – ${loc(lang, p.category.name, p.category.nameHi)}` : ""}.`) +
    (price ? ` ${d.price.label}: ${price}.` : "") + ` ${p.stockStatus === "IN_STOCK" ? d.stock.in : d.stock.out}.`;
  return {
    title: name,
    description,
    alternates: alternates(lang, `/products/${p.slug}`),
    openGraph: { title: name, description, images: p.image ? [p.image] : undefined, locale: lang === "hi" ? "hi_IN" : "en_IN" },
  };
}

export async function ProductPage({ params, lang }: { params: Promise<{ slug: string }>; lang: Lang }) {
  const d = t(lang);
  const { slug } = await params;
  const [p, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!p) notFound();

  const name = loc(lang, p.name, p.nameHi);
  const showEnglishName = lang === "hi" && name !== p.name;
  // Messages to the shop carry the English name too, so the exact item is clear.
  const msgName = showEnglishName ? `${name} (${p.name})` : p.name;
  const description = loc(lang, p.description, p.descriptionHi);
  const categoryName = p.category ? loc(lang, p.category.name, p.category.nameHi) : null;
  const inStock = p.stockStatus === "IN_STOCK";
  const price = formatPrice(p.price?.toString());
  const images = [p.image, ...p.additionalImages].filter((x): x is string => !!x);
  const wa = whatsappLink(settings.whatsappNumber, d.pdp.waMsg(msgName));
  const bulkWa = whatsappLink(settings.whatsappNumber, d.pdp.bulkMsg(msgName));
  const bulkMail = settings.contactEmail
    ? `mailto:${settings.contactEmail}?subject=${encodeURIComponent(d.pdp.bulkSubject(msgName))}&body=${encodeURIComponent(d.pdp.bulkMsg(msgName))}`
    : null;
  const related = p.categoryId
    ? (await prisma.product.findMany({
        where: { status: "ACTIVE", categoryId: p.categoryId, NOT: { id: p.id } },
        select: publicProductSelect,
        orderBy: [{ stockStatus: "asc" }, { createdAt: "asc" }],
        take: 4,
      })).map(toCard)
    : [];

  const base = (process.env.SITE_URL || "").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: description ?? undefined,
    image: images.map((i) => base + i),
    category: categoryName ?? undefined,
    brand: { "@type": "Brand", name: settings.businessName },
    ...(price && {
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: p.price!.toString(),
        availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${base}${lp(lang, `/products/${p.slug}`)}`,
      },
    }),
  };

  return (
    <div className="container-page py-6 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link href={lp(lang, "/")} className="hover:text-ink">{d.nav.home}</Link>
        <ChevronRight className="size-4" />
        <Link href={lp(lang, "/products")} className="hover:text-ink">{d.pdp.breadcrumbProducts}</Link>
        {p.category && (
          <>
            <ChevronRight className="size-4" />
            <Link href={lp(lang, `/categories/${p.category.slug}`)} className="hover:text-ink">{categoryName}</Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <Gallery images={images} name={name} dim={!inStock} lang={lang} />

        <div className="flex flex-col">
          {p.category && (
            <Link href={lp(lang, `/categories/${p.category.slug}`)} className="self-start rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100">
              {categoryName}
            </Link>
          )}
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">{name}</h1>
          {showEnglishName && <p className="mt-1 text-base text-slate-500" lang="en">{p.name}</p>}

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{d.price.label}</p>
              <p className={price ? "mt-1 font-display text-4xl font-extrabold text-ink" : "mt-1 font-display text-2xl font-bold text-brand-700"}>{price ?? d.price.contact}</p>
              <p className="mt-1 text-sm text-slate-500">{price ? d.price.inr : d.price.ask}</p>
            </div>
            <StockBadge inStock={inStock} large lang={lang} />
          </div>

          {!inStock && (
            <div role="status" className="mt-6 flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
              <AlertTriangle className="mt-0.5 size-5 shrink-0" />
              <div>
                <p className="font-semibold">{d.pdp.oosTitle}</p>
                <p className="mt-0.5 text-sm text-red-700">{d.pdp.oosText}</p>
              </div>
            </div>
          )}

          {(wa || settings.contactPhone) && (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 py-3.5 text-base">
                  <WhatsAppIcon className="size-5" /> {inStock ? d.pdp.enquire : d.pdp.askAvail}
                </a>
              )}
              {settings.contactPhone && (
                <a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="btn-secondary py-3.5 text-base sm:px-6">
                  <Phone className="size-4" /> {d.pdp.call}
                </a>
              )}
            </div>
          )}

          <section aria-labelledby="bulk-title" className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/60 p-5">
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-brand-600 p-2.5 text-white"><Boxes className="size-5" /></span>
              <div>
                <h2 id="bulk-title" className="text-base font-semibold">{d.pdp.bulkTitle}</h2>
                <p className="mt-0.5 text-sm text-slate-600">{d.pdp.bulkText}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {bulkWa ? (
                <a href={bulkWa} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 py-3"><MessageSquare className="size-4" /> {d.pdp.bulkBtn}</a>
              ) : (
                <Link href={lp(lang, `/contact?bulk=${encodeURIComponent(p.slug)}`)} className="btn-primary flex-1 py-3"><MessageSquare className="size-4" /> {d.pdp.bulkBtn}</Link>
              )}
              {settings.contactPhone && (
                <a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="btn-secondary py-3"><Phone className="size-4" /> {d.pdp.call}</a>
              )}
              {bulkMail && <a href={bulkMail} className="btn-secondary py-3"><Mail className="size-4" /> {d.pdp.email}</a>}
            </div>
          </section>

          <div className="mt-8 border-t border-slate-100 pt-7">
            <h2 className="text-lg font-semibold">{d.pdp.descTitle}</h2>
            {description ? (
              <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">{description}</p>
            ) : (
              <p className="mt-3 text-slate-500">{d.pdp.noDesc}</p>
            )}
          </div>

          <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 text-sm">
            <div className="bg-white p-4"><dt className="text-slate-500">{d.pdp.category}</dt><dd className="mt-1 font-medium text-ink">{categoryName ?? "—"}</dd></div>
            <div className="bg-white p-4"><dt className="text-slate-500">{d.pdp.availability}</dt><dd className={`mt-1 font-semibold ${inStock ? "text-emerald-700" : "text-red-700"}`}>{inStock ? d.stock.in : d.stock.out}</dd></div>
          </dl>

          <p className="mt-6 flex items-center gap-2 text-sm text-slate-500"><ShieldCheck className="size-4 shrink-0 text-brand-600" /> {d.pdp.trust}</p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold">{d.pdp.moreIn(categoryName ?? "")}</h2>
            <Link href={lp(lang, `/categories/${p.category!.slug}`)} className="shrink-0 whitespace-nowrap text-sm font-semibold text-brand-700 hover:underline">{d.pdp.viewAll}</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} lang={lang} />)}
          </div>
        </section>
      )}
    </div>
  );
}
