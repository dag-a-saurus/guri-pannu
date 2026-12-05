import { CategoryPage, categoryMetadata } from "@/components/public/pages/CategoriesPage";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ params }: Props) {
  return categoryMetadata("en", (await params).slug);
}

export default function Page({ params, searchParams }: Props) {
  return <CategoryPage params={params} searchParams={searchParams} lang="en" />;
}
