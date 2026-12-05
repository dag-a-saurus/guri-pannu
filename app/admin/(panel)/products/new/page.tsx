import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "Add Product" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="Add New Product" description="Fill in the details below. Fields marked * are required." />
      {categories.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-slate-600">Create at least one category before adding products.</p>
          <Link href="/admin/categories" className="btn-primary mt-4">Manage categories</Link>
        </div>
      ) : (
        <ProductForm
          categories={categories}
          initial={{ name: "", nameHi: "", description: "", descriptionHi: "", price: "", categoryId: "", stockStatus: "IN_STOCK", quantity: "", status: "ACTIVE", image: null, additionalImages: [] }}
        />
      )}
    </>
  );
}
