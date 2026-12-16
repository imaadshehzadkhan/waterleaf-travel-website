import type { Metadata } from "next";
import seed from "@/data/seed.json";
import PackagesView from "./PackagesView";

export const metadata: Metadata = {
  title: { absolute: seed.settings.seo_packages_title },
  description: seed.settings.seo_packages_description,
  alternates: { canonical: "/packages/" },
  openGraph: { title: seed.settings.seo_packages_title, description: seed.settings.seo_packages_description },
};

export default function Page() {
  return <PackagesView />;
}
