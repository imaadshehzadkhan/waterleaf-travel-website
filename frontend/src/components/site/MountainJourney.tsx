"use client";

import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import SceneGate from "@/components/three/SceneGate";

const MountainScene = dynamic(() => import("@/components/three/MountainScene"), { ssr: false });

const STOPS = [
  { t: 0.04, name: "Srinagar", sub: "Dal Lake houseboats", text: "Wake up on a carved-cedar houseboat, drift through floating markets at dawn and watch the sun sink behind the Zabarwan hills from a shikara.", img: "/images/dal-shikara.jpg" },
  { t: 0.27, name: "Gulmarg", sub: "Meadow of flowers · Snow", text: "Ride one of the world's highest gondolas to Apharwat peak, ski powder slopes in winter or walk through wildflower meadows in summer.", img: "/images/gulmarg-gondola.jpg" },
  { t: 0.5, name: "Pahalgam", sub: "Valley of shepherds", text: "Pine forests, the roaring Lidder river and the storybook meadows of Betaab and Aru — Kashmir at its most peaceful.", img: "/images/pahalgam-river.jpg" },
  { t: 0.72, name: "Sonamarg", sub: "Meadow of gold · Glaciers", text: "Pony rides to the Thajiwas glacier, river rafting on the Sindh and the gateway to the great Himalayan passes.", img: "/images/sonamarg-peaks.jpg" },
  { t: 0.95, name: "Ladakh", sub: "Land of high passes", text: "Cross Zoji La into a cold desert of turquoise lakes, ancient monasteries and some of the highest roads on Earth.", img: "/images/ladakh-pangong.jpg" },
];

/** Scroll-driven 3D flight through a procedurally generated Himalayan valley. */
export default function MountainJourney() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "200px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  const [p, setP] = useState(0);
  const labels = useRef<(HTMLDivElement | null)[]>([]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setP(v);
    let best = 0;
    STOPS.forEach((s, i) => {
      if (Math.abs(s.t - v) < Math.abs(STOPS[best].t - v)) best = i;
    });
    setActive(best);
  });

  const stop = STOPS[active];
  return (
    <section ref={ref} className="relative h-[600vh] bg-ink" aria-label="3D journey through Kashmir">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute inset-0">
          <SceneGate>
            <MountainScene progress={scrollYProgress} active={inView} labels={labels} />
          </SceneGate>
          {STOPS.map((s, i) => (
            <div
              key={s.name}
              ref={(el) => {
                labels.current[i] = el;
              }}
              className="pointer-events-none absolute top-0 left-0 rounded-full border border-white/30 bg-black/45 px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-white opacity-0 backdrop-blur-md will-change-transform"
            >
              📍 {s.name}
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6">
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.4em] text-gold uppercase">
            <span className="h-px w-10 bg-gold" /> Fly through the valley · scroll
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={stop.name}
              initial={{ opacity: 0, y: 50, rotateX: -30 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -40, rotateX: 25 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 900 }}
              className="max-w-lg"
            >
              <p className="font-display text-[22vw] leading-none text-white/10 md:text-[10rem]">0{active + 1}</p>
              <h3 className="-mt-10 font-display text-6xl text-white md:-mt-16 md:text-8xl">{stop.name}</h3>
              <p className="mt-2 text-lg text-gold-soft">{stop.sub}</p>
              <p className="mt-5 leading-relaxed text-white/75">{stop.text}</p>
              <div className="pointer-events-auto mt-6 flex items-center gap-4">
                <img src={stop.img} alt={`${stop.name}, Kashmir`} className="h-20 w-28 rounded-2xl object-cover ring-2 ring-white/20" />
                <Link href="/packages/" className="rounded-full border border-white/25 px-5 py-2.5 text-sm text-white transition hover:bg-white hover:text-ink">
                  See {stop.name} tours →
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* progress rail */}
        <div className="absolute top-1/2 right-6 hidden -translate-y-1/2 flex-col items-end gap-5 md:flex">
          {STOPS.map((s, i) => (
            <div key={s.name} className="flex items-center gap-3">
              <span className={`text-xs tracking-widest uppercase transition ${i === active ? "text-gold" : "text-white/40"}`}>{s.name}</span>
              <span className={`h-2.5 rounded-full transition-all duration-500 ${i === active ? "w-10 bg-gold" : "w-2.5 bg-white/30"}`} />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-6 bottom-8 h-[2px] rounded-full bg-white/10 md:inset-x-auto md:right-6 md:left-6">
          <div className="h-full rounded-full bg-gradient-to-r from-teal to-gold" style={{ width: `${p * 100}%` }} />
        </div>
      </div>
    </section>
  );
}
