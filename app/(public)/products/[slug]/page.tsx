import { ProductPage, productMetadata } from "@/components/public/pages/ProductPage";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return productMetadata("en", (await params).slug);
}

export default function Page({ params }: Props) {
  return <ProductPage params={params} lang="en" />;
}
