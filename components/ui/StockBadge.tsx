import clsx from "clsx";
import { t, type Lang } from "@/lib/i18n";

export function StockBadge({ inStock, large, className, lang = "en" }: { inStock: boolean; large?: boolean; className?: string; lang?: Lang }) {
  const d = t(lang);
  return (
    <span className={clsx(inStock ? "badge-in" : "badge-out", large && "px-3 py-1.5 text-sm", className)}>
      <span className={clsx("size-1.5 rounded-full", inStock ? "bg-emerald-500" : "bg-red-500", large && "size-2")} />
      {inStock ? d.stock.in : d.stock.out}
    </span>
  );
}
