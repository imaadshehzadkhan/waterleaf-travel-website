import type { MetadataRoute } from "next";
import seed from "@/data/seed.json";
import { SITE_URL } from "@/lib/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/about/", "/packages/", "/gallery/", "/contact/"].map((p, i) => ({
    url: `${SITE_URL}${p || "/"}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: i === 0 ? 1 : 0.8,
  }));
  const pkgs = seed.packages.map((p) => ({
    url: `${SITE_URL}/packages/view/?slug=${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...pages, ...pkgs];
}
