"use client";

import { useEffect } from "react";
import { api } from "@/lib/api";
import { SITE_URL } from "@/lib/config";
import type { SiteData } from "@/lib/types";

type ModelContext = { registerTool: (tool: Record<string, unknown>, opts?: { signal?: AbortSignal }) => unknown };

/** Lets AI assistants in the browser look up tour packages (WebMCP). Read-only. */
export default function AgentTools() {
  useEffect(() => {
    const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!mc?.registerTool) return;
    const ac = new AbortController();
    try {
      mc.registerTool(
        {
          name: "list_tour_packages",
          description: "List WaterLeaf Travel Company's current Kashmir and Ladakh tour packages with destination, duration, price per person in INR and link.",
          inputSchema: { type: "object", properties: { search: { type: "string", description: "Optional word to filter by, e.g. Gulmarg or honeymoon" } } },
          annotations: { readOnlyHint: true },
          execute: async ({ search = "" }: { search?: string } = {}) => {
            const { packages } = await api<SiteData>("site", { auth: false });
            const q = search.toLowerCase();
            const list = packages
              .filter((p) => !q || `${p.title} ${p.destination} ${p.category}`.toLowerCase().includes(q))
              .map((p) => ({ title: p.title, destination: p.destination, category: p.category, duration: p.duration, price_inr: p.price, url: `${SITE_URL}/packages/view/?slug=${p.slug}` }));
            return { content: [{ type: "text", text: JSON.stringify(list) }] };
          },
        },
        { signal: ac.signal },
      );
    } catch {
      /* not supported in this browser */
    }
    return () => ac.abort();
  }, []);
  return null;
}
