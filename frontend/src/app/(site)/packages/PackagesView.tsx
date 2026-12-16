"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { SeoSync, VideoCta } from "@/components/site/Blocks";
import PackageCard from "@/components/site/PackageCard";
import PageHero from "@/components/site/PageHero";
import { Reveal, SectionHeading } from "@/components/site/motion";
import { useSite } from "@/lib/site";

export default function PackagesView() {
  const { packages } = useSite();
  const cats = useMemo(() => ["All", ...Array.from(new Set(packages.map((p) => p.category).filter(Boolean)))], [packages]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");

  const list = useMemo(() => {
    let l = packages.filter((p) => (cat === "All" || p.category === cat) && (p.title + p.destination + p.summary).toLowerCase().includes(q.toLowerCase()));
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [packages, cat, q, sort]);

  return (
    <>
      <SeoSync page="packages" />
      <PageHero eyebrow="Tour Packages" title="Find your Kashmir story" text="Honeymoons on the lake, family holidays across the valleys, snow adventures and high-altitude expeditions — every package can be customised." image="/images/gulmarg-snow.jpg" />

      <section className="bg-cream py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading eyebrow={`${packages.length} curated journeys`} title="Choose your journey" />
            <Reveal className="flex flex-col gap-3 sm:flex-row">
              <label className="relative">
                <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Gulmarg, honeymoon…" className="w-full rounded-full border border-black/10 bg-white py-3 pr-5 pl-11 text-sm outline-none focus:border-emerald sm:w-72" />
              </label>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-black/10 bg-white px-5 py-3 text-sm outline-none">
                <option value="featured">Recommended</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </Reveal>
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`relative rounded-full px-5 py-2.5 text-sm font-medium transition ${cat === c ? "text-white" : "text-ink hover:bg-black/5"}`}>
                {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 -z-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>

          <motion.div layout className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 60, rotateX: -20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformPerspective: 1000 }}
                >
                  <PackageCard p={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {!list.length && <p className="py-20 text-center text-stone">No packages match your search. Try another destination — or ask us to build a custom trip!</p>}
        </div>
      </section>
      <VideoCta />
    </>
  );
}
