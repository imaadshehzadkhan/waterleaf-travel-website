"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { FaqList, SeoSync, Testimonials, VideoCta } from "@/components/site/Blocks";
import PageHero from "@/components/site/PageHero";
import { Reveal, SectionHeading } from "@/components/site/motion";
import { asset } from "@/lib/api";
import { useSite } from "@/lib/site";

import SceneGate from "@/components/three/SceneGate";

const RingCarousel = dynamic(() => import("@/components/three/RingCarousel"), { ssr: false });

export default function GalleryView() {
  const { gallery, testimonials, faqs } = useSite();
  const cats = useMemo(() => ["All", ...Array.from(new Set(gallery.map((g) => g.category).filter(Boolean)))], [gallery]);
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const [caption, setCaption] = useState<string | null>(null);
  const list = gallery.filter((g) => cat === "All" || g.category === cat);

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((v) => (v === null ? v : (v + 1) % list.length));
      if (e.key === "ArrowLeft") setOpen((v) => (v === null ? v : (v - 1 + list.length) % list.length));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, list.length]);

  return (
    <>
      <SeoSync page="gallery" />
      <PageHero eyebrow="Gallery & Testimonials" title="Moments from the valley" text="Photos from the places we take our travellers — and what they said when they came home." image="/images/dal-boats.jpg" />

      {/* 3D ring */}
      <section className="relative bg-ink pt-20">
        <div className="relative h-[480px] cursor-grab active:cursor-grabbing md:h-[600px]" data-cursor>
          <SceneGate delay={1200}>
            <RingCarousel items={gallery.slice(0, 14).map((g) => ({ image: asset(g.image), caption: g.caption }))} onHover={setCaption} />
          </SceneGate>
          <motion.p animate={{ opacity: caption ? 1 : 0 }} className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-ink">
            {caption ?? " "}
          </motion.p>
        </div>
      </section>

      {/* Masonry gallery */}
      <section className="bg-cream py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading eyebrow="Curated photo gallery" title="Every frame, a postcard" />
          <div className="mt-10 flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`relative rounded-full px-5 py-2.5 text-sm font-medium ${cat === c ? "text-white" : "text-ink hover:bg-black/5"}`}>
                {cat === c && <motion.span layoutId="gal-pill" className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
          <motion.div layout className="mt-12 columns-1 gap-5 sm:columns-2 lg:columns-3">
            <AnimatePresence>
              {list.map((g, i) => (
                <motion.button
                  layout
                  key={g.id}
                  onClick={() => setOpen(i)}
                  initial={{ opacity: 0, y: 50, rotateX: -15 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.7, delay: (i % 3) * 0.08 }}
                  className="group relative mb-5 block w-full overflow-hidden rounded-3xl break-inside-avoid"
                >
                  <img src={asset(g.image)} alt={g.caption} loading="lazy" className={`w-full object-cover transition duration-700 group-hover:scale-110 ${i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/3]"}`} />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/80 via-transparent to-transparent p-5 opacity-0 transition duration-500 group-hover:opacity-100">
                    <div className="translate-y-4 text-left transition duration-500 group-hover:translate-y-0">
                      <p className="text-xs tracking-widest text-gold uppercase">{g.category}</p>
                      <p className="font-display text-xl text-white">{g.caption}</p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {open !== null && list[open] && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <button className="absolute top-6 right-6 text-white" aria-label="Close">
              <X className="h-8 w-8" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + list.length) % list.length); }} className="absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white" aria-label="Previous">
              <ChevronLeft />
            </button>
            <motion.figure key={open} initial={{ opacity: 0, scale: 0.9, rotateY: -15 }} animate={{ opacity: 1, scale: 1, rotateY: 0 }} style={{ transformPerspective: 1200 }} className="max-h-[85vh] max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <img src={asset(list[open].image)} alt={list[open].caption} className="max-h-[78vh] rounded-2xl object-contain" />
              <figcaption className="mt-4 text-center font-display text-xl text-white">{list[open].caption}</figcaption>
            </motion.figure>
            <button onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % list.length); }} className="absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white" aria-label="Next">
              <ChevronRight />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {testimonials.length > 0 && <section className="relative overflow-hidden bg-ink py-28 md:py-36">
        <div className="absolute top-0 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-emerald/20 blur-[140px]" />
        <div className="relative mx-auto max-w-7xl px-6">
          <SectionHeading center light eyebrow="Traveller reviews" title="Loved by travellers across India" />
          <div className="mt-20">
            <Testimonials items={testimonials} />
          </div>
        </div>
      </section>}

      <section className="bg-cream py-28">
        <div className="mx-auto max-w-4xl px-6">
          <SectionHeading center eyebrow="FAQ" title="Frequently asked questions" />
          <Reveal className="mt-14">
            <FaqList items={faqs} />
          </Reveal>
        </div>
      </section>
      <VideoCta />
    </>
  );
}
