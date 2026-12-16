import type { Metadata } from "next";
import seed from "@/data/seed.json";
import ContactView from "./ContactView";

export const metadata: Metadata = {
  title: { absolute: seed.settings.seo_contact_title },
  description: seed.settings.seo_contact_description,
  alternates: { canonical: "/contact/" },
  openGraph: { title: seed.settings.seo_contact_title, description: seed.settings.seo_contact_description },
};

export default function Page() {
  return <ContactView />;
}
