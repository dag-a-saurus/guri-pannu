import { CategoriesPage, categoriesMetadata } from "@/components/public/pages/CategoriesPage";

export const dynamic = "force-dynamic";
export const generateMetadata = () => categoriesMetadata("hi");

export default function Page() {
  return <CategoriesPage lang="hi" />;
}
