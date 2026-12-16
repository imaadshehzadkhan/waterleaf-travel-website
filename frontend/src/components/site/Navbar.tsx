"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { telLink, useSite } from "@/lib/site";
import Logo from "./Logo";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About Us" },
  { href: "/packages/", label: "Tour Packages" },
  { href: "/gallery/", label: "Gallery & Reviews" },
  { href: "/contact/", label: "Contact" },
];

export default function Navbar() {
  const { settings } = useSite();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 400 && y > prev && !open);
  });

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, "")));

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: hidden ? -110 : 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4"
      >
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 md:px-6 ${
            scrolled ? "glass-dark shadow-[0_10px_40px_-10px_rgba(0,0,0,.5)]" : "bg-transparent"
          }`}
        >
          <Link href="/" aria-label="WaterLeaf Travel Company — Home">
            <Logo />
          </Link>
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive(n.href) ? "text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {isActive(n.href) && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-white/12 ring-1 ring-white/15" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            {settings.phone && <a href={telLink(settings.phone)} className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm whitespace-nowrap text-white/80 transition hover:text-white xl:flex">
              <Phone className="h-4 w-4 text-gold" /> {settings.phone}
            </a>}
            <Link
              href="/contact/"
              className="hidden rounded-full bg-gold px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-ink shadow-[0_8px_30px_-6px_rgba(217,169,78,.7)] transition hover:-translate-y-0.5 hover:bg-gold-soft sm:block"
            >
              Plan My Trip
            </Link>
            <button onClick={() => setOpen(true)} className="rounded-full p-2 text-white lg:hidden" aria-label="Open menu">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-ink/95 px-6 py-6 backdrop-blur-xl lg:hidden"
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-white" aria-label="Close menu">
                <X className="h-7 w-7" />
              </button>
            </div>
            <ul className="mt-14 space-y-3">
              {NAV.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.07 }}>
                  <Link href={n.href} onClick={() => setOpen(false)} className={`font-display text-4xl ${isActive(n.href) ? "text-gold" : "text-white"}`}>
                    {n.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto space-y-3 text-white/70">
              {settings.phone && <a href={telLink(settings.phone)} className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold" /> {settings.phone}
              </a>}
              <p className="text-sm">{settings.email}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
