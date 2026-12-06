import { getSettings } from "@/lib/settings";
import { requireAdminPage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { ProfileForm } from "@/components/admin/ProfileForm";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [s, admin] = await Promise.all([getSettings(), requireAdminPage()]);
  return (
    <>
      <PageHeader title="Settings" description="Business details shown on the website, WhatsApp enquiry number and your admin login." />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SettingsForm
            initial={{
              businessName: s.businessName, tagline: s.tagline ?? "", taglineHi: s.taglineHi ?? "", addressHi: s.addressHi ?? "", businessHoursHi: s.businessHoursHi ?? "", whatsappNumber: s.whatsappNumber ?? "", contactPhone: s.contactPhone ?? "",
              contactEmail: s.contactEmail ?? "", address: s.address ?? "", businessHours: s.businessHours ?? "", businessLogo: s.businessLogo,
            }}
          />
        </div>
        <div className="space-y-6">
          <ProfileForm name={admin.name} email={admin.email} />
          <PasswordForm email={admin.email} />
        </div>
      </div>
    </>
  );
}
