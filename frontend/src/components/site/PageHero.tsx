"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { SplitText } from "./motion";

/** Inner-page hero: zooming parallax image or video with layered 3D text. */
export default function PageHero({ eyebrow, title, text, image, video }: { eyebrow: string; title: string; text?: string; image: string; video?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1.35]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-60%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, 25]);

  return (
    <section ref={ref} className="grain relative flex h-[78vh] min-h-[560px] items-end overflow-hidden bg-ink">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        {video ? (
          <video src={video} poster={image} autoPlay muted loop playsInline className="h-full w-full object-cover" />
        ) : (
          <motion.img src={image} alt="" initial={{ scale: 1.3 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }} className="h-full w-full object-cover" />
        )}
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
      <motion.div style={{ y: textY, opacity, rotateX, transformPerspective: 900 }} className="relative mx-auto w-full max-w-7xl px-6 pb-20 md:pb-28">
        <motion.p initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-[0.4em] text-gold uppercase">
          <span className="h-px w-12 bg-gold" /> {eyebrow}
        </motion.p>
        <h1 className="max-w-4xl font-display text-5xl leading-[1.02] text-white md:text-7xl lg:text-8xl">
          <SplitText text={title} delay={0.2} stagger={0.08} />
        </h1>
        {text && (
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8 }} className="mt-6 max-w-2xl text-lg text-white/75">
            {text}
          </motion.p>
        )}
      </motion.div>
    </section>
  );
}
