import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import seed from "@/data/seed.json";
import "./globals.css";

const display = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["normal", "italic"] });
const sans = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

import { SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: seed.settings.seo_home_title, template: "%s | WaterLeaf Travel" },
  description: seed.settings.seo_home_description,
  keywords: [
    "Kashmir tour packages",
    "Kashmir honeymoon package",
    "Srinagar houseboat",
    "Gulmarg snow trip",
    "Pahalgam tour",
    "Sonamarg",
    "Leh Ladakh tour package",
    "Kashmir travel agency",
    "Dal Lake shikara",
  ],
  openGraph: {
    type: "website",
    siteName: "WaterLeaf Travel Company",
    title: seed.settings.seo_home_title,
    description: seed.settings.seo_home_description,
    images: [{ url: "/images/dal-houseboat.jpg", width: 1600, height: 1067, alt: "Houseboats on Dal Lake, Srinagar" }],
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/images/logo-mark.png", apple: "/images/logo-mark.png" },
};

export const viewport: Viewport = {
  themeColor: "#040f24",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
