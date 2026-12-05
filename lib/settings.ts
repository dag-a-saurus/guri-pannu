import "server-only";
import { cache } from "react";
import { prisma } from "./db";

export const DEFAULT_SETTINGS = {
  id: 1,
  businessName: "Guri Pannu Store",
  tagline: "Dairy farming, veterinary & artificial insemination equipment" as string | null,
  taglineHi: "डेयरी फार्मिंग, पशु चिकित्सा और कृत्रिम गर्भाधान उपकरण" as string | null,
  businessLogo: null as string | null,
  whatsappNumber: null as string | null,
  contactEmail: null as string | null,
  contactPhone: null as string | null,
  address: null as string | null,
  addressHi: null as string | null,
  businessHours: null as string | null,
  businessHoursHi: null as string | null,
};

export type Settings = typeof DEFAULT_SETTINGS;

export const getSettings = cache(async (): Promise<Settings> => {
  const s = await prisma.businessSettings.findUnique({ where: { id: 1 } });
  if (!s) return DEFAULT_SETTINGS;
  const { updatedAt: _u, ...rest } = s;
  return rest;
});
