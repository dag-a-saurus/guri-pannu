import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { settingsSchema } from "@/lib/validation";
import { deleteImage, saveImage, UploadError } from "@/lib/storage";
import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";

export const PUT = handle(async (req: Request) => {
  await requireAdminApi(req);
  const fd = await req.formData();
  const data = settingsSchema.parse({
    businessName: fd.get("businessName") ?? "",
    tagline: fd.get("tagline") ?? "",
    taglineHi: fd.get("taglineHi") ?? "",
    whatsappNumber: fd.get("whatsappNumber") ?? "",
    contactPhone: fd.get("contactPhone") ?? "",
    contactEmail: fd.get("contactEmail") ?? "",
    address: fd.get("address") ?? "",
    addressHi: fd.get("addressHi") ?? "",
    businessHours: fd.get("businessHours") ?? "",
    businessHoursHi: fd.get("businessHoursHi") ?? "",
  });
  const current = await getSettings();
  let businessLogo = current.businessLogo;
  const logo = fd.get("logo");
  if (logo && typeof logo === "object" && (logo as File).size > 0) {
    try {
      businessLogo = await saveImage(logo as File, "branding");
    } catch (e) {
      if (e instanceof UploadError) throw new HttpError(422, e.message, { logo: e.message });
      throw e;
    }
  } else if (fd.get("removeLogo") === "1") {
    businessLogo = null;
  }
  const saved = await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: { ...data, businessLogo },
    create: { id: 1, ...data, businessLogo },
  });
  if (current.businessLogo && current.businessLogo !== businessLogo) await deleteImage(current.businessLogo);
  revalidatePath("/", "layout");
  return ok({ ok: true, settings: saved });
});

export const GET = handle(async (req: Request) => {
  await requireAdminApi(req);
  return ok({ settings: await getSettings() });
});
