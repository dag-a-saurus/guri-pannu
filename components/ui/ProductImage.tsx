import { ImageIcon } from "lucide-react";
import clsx from "clsx";

/** Product photo with a neutral placeholder when no image has been uploaded yet. */
export function ProductImage({
  src, alt, className, priority, size = "md", dim, soonLabel = "Image coming soon",
}: {
  src: string | null | undefined; alt: string; className?: string; priority?: boolean;
  size?: "sm" | "md" | "lg"; dim?: boolean; soonLabel?: string;
}) {
  if (!src) {
    return (
      <div
        className={clsx("flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-50 to-slate-100 text-slate-400", className)}
        role="img"
        aria-label={`${alt} – ${soonLabel}`}
      >
        <ImageIcon className={clsx(size === "sm" ? "size-5" : size === "lg" ? "size-14" : "size-9")} strokeWidth={1.4} />
        {size !== "sm" && <span className={clsx("px-2 text-center font-medium", size === "lg" ? "text-sm" : "text-[11px]")}>{soonLabel}</span>}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      className={clsx("h-full w-full object-contain", dim && "opacity-60 grayscale-[35%]", className)}
    />
  );
}
