import { ContactPage, contactMetadata } from "@/components/public/pages/ContactPage";

export const dynamic = "force-dynamic";
export const generateMetadata = () => contactMetadata("en");

export default function Page({ searchParams }: { searchParams: Promise<{ bulk?: string }> }) {
  return <ContactPage searchParams={searchParams} lang="en" />;
}
