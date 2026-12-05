export type Sort = "featured" | "price-asc" | "price-desc" | "name-asc" | "name-desc";
export type Avail = "all" | "in" | "out";
export type CatalogueFilters = { q?: string; category?: string; availability?: Avail; sort?: Sort };

const SORT_VALUES: Sort[] = ["featured", "price-asc", "price-desc", "name-asc", "name-desc"];

export function parseFilters(sp: Record<string, string | string[] | undefined>): CatalogueFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
  const availability = one("availability");
  const sort = one("sort") as Sort | undefined;
  return {
    q: one("q")?.slice(0, 100),
    category: one("category"),
    availability: availability === "in" || availability === "out" ? availability : "all",
    sort: sort && SORT_VALUES.includes(sort) ? sort : "featured",
  };
}
