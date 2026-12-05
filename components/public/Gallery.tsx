"use client";

import { useState } from "react";
import clsx from "clsx";
import { ProductImage } from "@/components/ui/ProductImage";
import { t, type Lang } from "@/lib/i18n";

export function Gallery({ images, name, dim, lang }: { images: string[]; name: string; dim?: boolean; lang: Lang }) {
  const d = t(lang);
  const [active, setActive] = useState(0);
  const current = images[active] ?? null;
  return (
    <div>
      <div className="card aspect-square overflow-hidden bg-white p-6 sm:p-10">
        <ProductImage src={current} alt={name} priority size="lg" dim={dim} className="rounded-xl" soonLabel={d.img.soon} />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={d.pdp.image(i + 1, images.length)}
              aria-current={i === active}
              className={clsx(
                "aspect-square overflow-hidden rounded-xl border-2 bg-white p-1.5 transition",
                i === active ? "border-brand-600" : "border-slate-200 hover:border-slate-300"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="size-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
