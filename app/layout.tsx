import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import { headers } from "next/headers";
import { Toaster } from "sonner";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap", weight: ["600", "700", "800"] });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-deva", display: "swap", weight: ["400", "500", "600", "700", "800"] });

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: { default: `${s.businessName} – Dairy, Veterinary & AI Equipment`, template: `%s | ${s.businessName}` },
    description: s.tagline || "Dairy farming equipment, veterinary instruments and artificial insemination equipment.",
    icons: s.businessLogo ? { icon: s.businessLogo } : undefined,
    openGraph: { siteName: s.businessName, type: "website", locale: "en_IN" },
  };
}

export const viewport: Viewport = { themeColor: "#157254", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = (await headers()).get("x-lang") === "hi" ? "hi" : "en";
  return (
    <html lang={lang} className={`${inter.variable} ${jakarta.variable} ${deva.variable}`}>
      <body className="min-h-screen font-sans">
        {children}
        <Toaster richColors position="top-center" closeButton toastOptions={{ duration: 3500 }} />
      </body>
    </html>
  );
}
