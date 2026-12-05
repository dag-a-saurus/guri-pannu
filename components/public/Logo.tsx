import Link from "next/link";
import { Milk } from "lucide-react";

export function Logo({ name, logo, light, href = "/" }: { name: string; logo: string | null; light?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-2.5" aria-label={`${name} – home`}>
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="size-10 shrink-0 rounded-xl object-contain" />
      ) : (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
          <Milk className="size-5" />
        </span>
      )}
      <span className={`truncate font-display text-[17px] font-bold leading-tight sm:text-lg ${light ? "text-white" : "text-ink"}`}>{name}</span>
    </Link>
  );
}
