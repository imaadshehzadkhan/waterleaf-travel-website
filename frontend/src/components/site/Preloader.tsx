"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

let shown = false;

export default function Preloader() {
  const [done, setDone] = useState(shown);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (shown) return;
    // Only greet once per browser session, and never block the page for long.
    if (sessionStorage.getItem("wl_intro")) {
      shown = true;
      setDone(true);
      return;
    }
    sessionStorage.setItem("wl_intro", "1");
    const hardStop = setTimeout(() => {
      shown = true;
      setDone(true);
    }, 2600);
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1900);
      setCount(Math.round(100 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else
        setTimeout(() => {
          shown = true;
          setDone(true);
        }, 250);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hardStop);
    };
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-white"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          style={{ clipPath: "inset(0 0 0% 0)" }}
        >
          <div className="relative">
            <motion.div
              initial={{ scale: 0.4, opacity: 0, rotateY: -180 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-white shadow-[0_0_60px_rgba(42,143,216,.55)]"
            >
              <img src="/images/logo-mark.png" alt="WaterLeaf Travel Company" className="h-[90%] w-[90%] object-contain" />
            </motion.div>
          </div>
          <div className="mt-6 overflow-hidden">
            <motion.p initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="font-display text-3xl tracking-wide">
              WATER<span className="text-leaf">LEAF</span>
            </motion.p>
          </div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-2 text-[10px] tracking-[0.5em] text-white/50 uppercase">
            Explore · Travel · Discover
          </motion.p>
          <div className="absolute right-8 bottom-8 font-display text-7xl text-white/10 tabular-nums md:text-9xl">{count}</div>
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5">
            <div className="h-full bg-gradient-to-r from-teal to-gold" style={{ width: `${count}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
