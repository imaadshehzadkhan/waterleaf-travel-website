"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Plus, Quote, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/api";
import { useSite, waLink } from "@/lib/site";
import type { Faq, Testimonial } from "@/lib/types";
import LazyVideo from "./LazyVideo";
import { Magnetic, Reveal, SplitText } from "./motion";
import { WhatsAppIcon } from "./SocialIcons";

/** Keeps document title/description in sync with SEO fields edited in the dashboard. */
export function SeoSync({ page }: { page: "home" | "about" | "packages" | "gallery" | "contact" }) {
  const { settings, live } = useSite();
  useEffect(() => {
    if (!live) return;
    const t = settings[`seo_${page}_title`];
    const d = settings[`seo_${page}_description`];
    if (t) document.title = t;
    if (d) document.querySelector('meta[name="description"]')?.setAttribute("content", d);
  }, [live, settings, page]);
  return null;
}

/** Infinite scrolling ribbon of words, skewed for a dynamic 3D feel. */
export function Marquee({ items, dark = false, speed = 40, reverse = false }: { items: string[]; dark?: boolean; speed?: number; reverse?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], reverse ? ["-10%", "5%"] : ["5%", "-10%"]);
  const row = [...items, ...items];
  return (
    <div ref={ref} className={`relative overflow-hidden py-6 ${dark ? "bg-ink text-white" : "bg-gold text-ink"}`}>
      <motion.div style={{ x }}>
        <div className="marquee flex w-max items-center gap-10 whitespace-nowrap" style={{ ["--marquee-speed" as string]: `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}>
          {row.map((t, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-3xl italic md:text-5xl">
              {t}
              <svg viewBox="0 0 24 24" className={`h-6 w-6 ${dark ? "text-gold" : "text-emerald"}`} fill="currentColor">
                <path d="M12 2c-4 4-5.5 8-4.2 11.5C9 16.5 11 18 12 18.5c1-.5 3-2 4.2-5C17.5 10 16 6 12 2z" />
              </svg>
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/** 3D stacked testimonial deck. */
export function Testimonials({ items, dark = true }: { items: Testimonial[]; dark?: boolean }) {
  const [i, setI] = useState(0);
  const n = items.length;
  useEffect(() => {
    if (!n) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 6500);
    return () => clearInterval(t);
  }, [n]);
  if (!n) return null;
  return (
    <div className="relative">
      <div className="relative mx-auto h-[400px] max-w-3xl md:h-[340px]" style={{ perspective: 1400 }}>
        {items.map((t, k) => {
          const off = (k - i + n) % n;
          const visible = off < 3;
          return (
            <motion.figure
              key={t.id}
              className={`absolute inset-0 flex flex-col justify-between rounded-[32px] p-8 md:p-10 ${dark ? "glass text-white" : "bg-white text-ink shadow-2xl"}`}
              animate={{
                y: off * -26,
                z: off * -120,
                rotateX: off * 6,
                scale: 1 - off * 0.04,
                opacity: visible ? 1 - off * 0.3 : 0,
              }}
              style={{ zIndex: n - off, transformStyle: "preserve-3d" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <Quote className="h-10 w-10 text-gold" />
              <blockquote className="font-display text-xl leading-relaxed md:text-2xl">“{t.text}”</blockquote>
              <figcaption className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {t.image ? (
                    <img src={asset(t.image)} alt="" className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-teal to-emerald font-semibold text-white">{t.name.charAt(0)}</span>
                  )}
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className={`text-xs ${dark ? "text-white/60" : "text-stone"}`}>
                      {t.location} · {t.trip}
                    </p>
                  </div>
                </div>
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className={`h-4 w-4 ${s < t.rating ? "fill-gold text-gold" : "text-white/20"}`} />
                  ))}
                </div>
              </figcaption>
            </motion.figure>
          );
        })}
      </div>
      <div className="mt-14 flex items-center justify-center gap-4">
        <button onClick={() => setI((v) => (v - 1 + n) % n)} className={`grid h-12 w-12 place-items-center rounded-full ring-1 transition hover:bg-gold hover:text-ink ${dark ? "text-white ring-white/20" : "ring-black/15"}`} aria-label="Previous review">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex gap-2">
          {items.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Review ${k + 1}`} className={`h-1.5 rounded-full transition-all ${k === i ? "w-8 bg-gold" : `w-3 ${dark ? "bg-white/25" : "bg-black/20"}`}`} />
          ))}
        </div>
        <button onClick={() => setI((v) => (v + 1) % n)} className={`grid h-12 w-12 place-items-center rounded-full ring-1 transition hover:bg-gold hover:text-ink ${dark ? "text-white ring-white/20" : "ring-black/15"}`} aria-label="Next review">
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(items[0]?.id ?? null);
  return (
    <div className="divide-y divide-black/10 border-y border-black/10">
      {items.map((f, k) => (
        <Reveal key={f.id} delay={k * 0.05}>
          <button onClick={() => setOpen(open === f.id ? null : f.id)} className="flex w-full items-center justify-between gap-6 py-6 text-left" aria-expanded={open === f.id}>
            <span className="font-display text-xl text-ink md:text-2xl">{f.question}</span>
            <motion.span animate={{ rotate: open === f.id ? 135 : 0 }} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${open === f.id ? "bg-emerald text-white" : "bg-sand text-ink"}`}>
              <Plus className="h-5 w-5" />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === f.id && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4 }} className="overflow-hidden">
                <p className="max-w-3xl pb-6 leading-relaxed text-stone">{f.answer}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>
      ))}
    </div>
  );
}

/** Full-bleed video call-to-action used at the bottom of pages. */
export function VideoCta() {
  const { settings } = useSite();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clip = useTransform(scrollYProgress, [0, 0.4], ["inset(12% 10% 12% 10% round 48px)", "inset(0% 0% 0% 0% round 0px)"]);
  return (
    <section ref={ref} className="relative bg-cream">
      <motion.div style={{ clipPath: clip }} className="relative flex min-h-[90vh] items-center justify-center overflow-hidden bg-ink">
        <LazyVideo src="/videos/dal-lake.mp4" poster="/images/dal-mountains.jpg" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink/80" />
        <div className="relative px-6 text-center">
          <p className="mb-6 text-xs font-semibold tracking-[0.4em] text-gold uppercase">Your Himalayan story starts here</p>
          <h2 className="mx-auto max-w-4xl font-display text-5xl leading-tight text-white md:text-7xl">
            <SplitText text="Let the valley call your name." />
          </h2>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <Link href="/contact/" className="block rounded-full bg-gold px-9 py-5 font-semibold text-ink shadow-[0_20px_50px_-10px_rgba(217,169,78,.8)] transition hover:bg-gold-soft">
                Plan My Journey
              </Link>
            </Magnetic>
            {settings.whatsapp && <Magnetic>
              <a href={waLink(settings.whatsapp, "Hi WaterLeaf! I'd like to plan a trip to Kashmir.")} target="_blank" rel="noopener noreferrer" className="glass flex items-center gap-2 rounded-full px-8 py-5 font-semibold text-white">
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> WhatsApp Us
              </a>
            </Magnetic>}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
