import { ProductsPage, productsMetadata } from "@/components/public/pages/ProductsPage";

export const dynamic = "force-dynamic";
export const generateMetadata = () => productsMetadata("en");

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ProductsPage searchParams={searchParams} lang="en" />;
}
