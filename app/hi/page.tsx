import { HomePage, homeMetadata } from "@/components/public/pages/HomePage";

export const dynamic = "force-dynamic";
export const generateMetadata = () => homeMetadata("hi");

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <HomePage searchParams={searchParams} lang="hi" />;
}
