import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/public/Logo";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50 via-slate-50 to-slate-100">
      <div className="container-page flex h-16 items-center justify-between">
        <Logo name={s.businessName} logo={s.businessLogo} />
        <Link href="/" className="text-sm font-medium text-slate-600 hover:text-ink">← Back to website</Link>
      </div>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="card w-full max-w-md p-6 shadow-xl shadow-slate-200/60 sm:p-8">{children}</div>
      </main>
    </div>
  );
}
