"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { Phone } from "lucide-react";
import { telLink, useSite, waLink } from "@/lib/site";
import { WhatsAppIcon } from "./SocialIcons";

export default function FloatingContact() {
  const { settings } = useSite();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <>
      {/* Scroll progress bar */}
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-teal via-gold to-gold-soft" />

      <div className="fixed right-4 bottom-5 z-50 flex flex-col items-end gap-3 md:right-6 md:bottom-7">
        {settings.phone && <motion.a
          href={telLink(settings.phone)}
          aria-label={`Call ${settings.phone}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 2.6, type: "spring" }}
          whileHover={{ scale: 1.1 }}
          className="grid h-12 w-12 place-items-center rounded-full bg-white text-emerald shadow-xl ring-1 ring-black/5"
        >
          <Phone className="h-5 w-5" />
        </motion.a>}
        {settings.whatsapp && <motion.a
          href={waLink(settings.whatsapp, "Hi WaterLeaf! I'd like to plan a Kashmir trip.")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 2.8, type: "spring" }}
          whileHover={{ scale: 1.1 }}
          className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-5px_rgba(37,211,102,.6)]"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/50" />
          <WhatsAppIcon className="relative h-7 w-7" />
          <span className="pointer-events-none absolute right-16 rounded-full bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100">
            Chat with us
          </span>
        </motion.a>}
      </div>
    </>
  );
}
