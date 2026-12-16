"use client";

import { createContext, useContext, useEffect, useState } from "react";
import seed from "@/data/seed.json";
import { api } from "./api";
import type { SiteData } from "./types";

// The static HTML is rendered with the seed content (good for SEO and instant paint);
// on load we swap in the live content managed from the dashboard.
const initial = seed as unknown as SiteData;
const SiteContext = createContext<SiteData & { live: boolean }>({ ...initial, live: false });

let cache: SiteData | null = null;

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteData & { live: boolean }>(cache ? { ...cache, live: true } : { ...initial, live: false });

  useEffect(() => {
    if (cache) return;
    let alive = true;
    api<SiteData>("site", { auth: false })
      .then((d) => {
        const merged: SiteData = {
          settings: { ...initial.settings, ...d.settings },
          packages: d.packages ?? initial.packages,
          gallery: d.gallery ?? initial.gallery,
          testimonials: d.testimonials ?? initial.testimonials,
          faqs: d.faqs ?? initial.faqs,
          forms: d.forms?.length ? d.forms : initial.forms,
        };
        cache = merged;
        if (alive) setData({ ...merged, live: true });
      })
      .catch(() => {
        /* API not reachable — keep built-in content */
      });
    return () => {
      alive = false;
    };
  }, []);

  return <SiteContext.Provider value={data}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

export const inr = (n: number) => "₹" + Number(n || 0).toLocaleString("en-IN");

export function waLink(number: string, text: string) {
  return `https://wa.me/${(number || "").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
export function telLink(phone: string) {
  return `tel:${(phone || "").replace(/[^\d+]/g, "")}`;
}

/** Normalise an Indian phone number for wa.me links (adds 91 to 10-digit numbers). */
export function intlPhone(p: string) {
  const d = (p || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 11 && d.startsWith("0")) return "91" + d.slice(1);
  return d;
}
