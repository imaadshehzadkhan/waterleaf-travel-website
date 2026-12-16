import type { Metadata } from "next";
import seed from "@/data/seed.json";
import GalleryView from "./GalleryView";

export const metadata: Metadata = {
  title: { absolute: seed.settings.seo_gallery_title },
  description: seed.settings.seo_gallery_description,
  alternates: { canonical: "/gallery/" },
  openGraph: { title: seed.settings.seo_gallery_title, description: seed.settings.seo_gallery_description },
};

export default function Page() {
  return <GalleryView />;
}
