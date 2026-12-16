import type { Metadata } from "next";
import seed from "@/data/seed.json";
import { preload } from "react-dom";
import HomeView from "./HomeView";

export const metadata: Metadata = {
  title: { absolute: seed.settings.seo_home_title },
  description: seed.settings.seo_home_description,
  alternates: { canonical: "/" },
};

export default function Page() {
  preload(seed.settings.hero_poster, { as: "image", fetchPriority: "high" });
  return <HomeView />;
}
