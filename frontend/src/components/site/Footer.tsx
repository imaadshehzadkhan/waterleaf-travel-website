"use client";

import { motion } from "framer-motion";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { telLink, useSite, waLink } from "@/lib/site";
import Logo from "./Logo";
import { NAV } from "./Navbar";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from "./SocialIcons";

export default function Footer() {
  const { settings, packages } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink pt-28 text-white/70">
      {/* Huge animated brand word */}
      <div className="pointer-events-none absolute inset-x-0 bottom-16 select-none text-center font-display text-[22vw] leading-none font-bold text-white/[0.03]">
        WaterLeaf
      </div>
      <div className="absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-emerald/25 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <Logo />
          <p className="text-sm leading-relaxed">{settings.about_text?.slice(0, 160)}…</p>
          <div className="flex gap-3">
            {[
              { href: settings.instagram, Icon: InstagramIcon, label: "Instagram" },
              { href: settings.facebook, Icon: FacebookIcon, label: "Facebook" },
              { href: settings.youtube, Icon: YoutubeIcon, label: "YouTube" },
              { href: settings.whatsapp && waLink(settings.whatsapp, "Hi WaterLeaf! I'd like to plan a trip."), Icon: WhatsAppIcon, label: "WhatsApp" },
            ]
              .filter((s) => s.href)
              .map(({ href, Icon, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ y: -4, rotate: -6 }}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/5 ring-1 ring-white/10 transition-colors hover:bg-gold hover:text-ink"
                >
                  <Icon className="h-4 w-4" />
                </motion.a>
              ))}
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-display text-lg text-white">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="transition hover:text-gold">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-5 font-display text-lg text-white">Popular Packages</h3>
          <ul className="space-y-2.5 text-sm">
            {packages.slice(0, 5).map((p) => (
              <li key={p.id}>
                <Link href={`/packages/view/?slug=${p.slug}`} className="transition hover:text-gold">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-5 font-display text-lg text-white">Get in Touch</h3>
          <ul className="space-y-4 text-sm">
            {settings.address && <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              {settings.address}
            </li>}
            {settings.phone && <li>
              <a href={telLink(settings.phone)} className="flex gap-3 hover:text-gold">
                <Phone className="h-4 w-4 text-gold" /> {settings.phone}
              </a>
            </li>}
            <li>
              <a href={`mailto:${settings.email}`} className="flex gap-3 hover:text-gold">
                <Mail className="h-4 w-4 text-gold" /> {settings.email}
              </a>
            </li>
            <li className="text-white/50">{settings.hours}</li>
          </ul>
        </div>
      </div>

      <div className="relative mx-auto mt-24 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 px-6 py-8 text-xs md:flex-row">
        <p>
          © {year} {settings.site_name}. All rights reserved.
        </p>
        <p className="flex items-center gap-2">
          Website by{" "}
          <a href="https://www.adtstechnologies.com" target="_blank" rel="noopener" className="group relative font-semibold tracking-wide text-white">
            <span className="text-gradient-gold">ADTS Technologies</span>
            <span className="absolute -bottom-1 left-0 h-px w-0 bg-gold transition-all duration-500 group-hover:w-full" />
          </a>
        </p>
      </div>
    </footer>
  );
}
