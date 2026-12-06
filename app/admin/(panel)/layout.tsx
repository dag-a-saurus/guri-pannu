import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { idleMinutes } from "@/lib/session-token";
import Link from "next/link";
import { Sidebar } from "@/components/admin/Sidebar";
import { IdleLogout } from "@/components/admin/IdleLogout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin Dashboard", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const [admin, settings] = await Promise.all([requireAdminPage(), getSettings()]);
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar businessName={settings.businessName} adminName={admin.name} adminEmail={admin.email} />
      <IdleLogout minutes={idleMinutes()} />
      <div className="lg:pl-64">
        {admin.email.endsWith("@example.com") && (
          <div role="alert" className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:px-6 lg:px-8">
            <b>Set your own login.</b> This account still uses the default email and password.{" "}
            <Link href="/admin/settings" className="font-semibold underline">Change email and password</Link>
          </div>
        )}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
