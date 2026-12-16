import type { Metadata } from "next";
import seed from "@/data/seed.json";
import AboutView from "./AboutView";

export const metadata: Metadata = {
  title: { absolute: seed.settings.seo_about_title },
  description: seed.settings.seo_about_description,
  alternates: { canonical: "/about/" },
  openGraph: { title: seed.settings.seo_about_title, description: seed.settings.seo_about_description },
};

export default function Page() {
  return <AboutView />;
}
