"use client";

import { ArrowUpRight, Clock, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import { asset } from "@/lib/api";
import { inr, useSite, waLink } from "@/lib/site";
import type { Package } from "@/lib/types";
import { TiltCard } from "./motion";
import { WhatsAppIcon } from "./SocialIcons";

export default function PackageCard({ p }: { p: Package }) {
  const { settings } = useSite();
  const href = `/packages/view/?slug=${p.slug}`;
  return (
    <TiltCard className="group h-full" max={8}>
      <article className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_30px_60px_-25px_rgba(6,24,58,.35)] ring-1 ring-black/5">
        <Link href={href} className="relative block aspect-[4/3.1] overflow-hidden" style={{ transform: "translateZ(30px)" }}>
          <img src={asset(p.image)} alt={`${p.title} — ${p.destination}`} loading="lazy" className="h-full w-full object-cover transition duration-[1.4s] ease-out group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <div className="absolute top-4 left-4 flex gap-2">
            {p.category && <span className="glass rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase">{p.category}</span>}
            {!!p.is_seasonal && (
              <span className="flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-ink uppercase">
                <Sparkles className="h-3 w-3" /> Offer
              </span>
            )}
          </div>
          <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between text-white">
            <span className="flex items-center gap-1.5 text-xs text-white/85">
              <Clock className="h-3.5 w-3.5 text-gold" /> {p.duration}
            </span>
            <span className="grid h-11 w-11 translate-y-3 place-items-center rounded-full bg-white text-ink opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:rotate-45 group-hover:opacity-100">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </Link>
        <div className="flex flex-1 flex-col p-6" style={{ transform: "translateZ(20px)" }}>
          <p className="mb-2 flex items-center gap-1.5 text-xs text-stone">
            <MapPin className="h-3.5 w-3.5 text-emerald" /> {p.destination}
          </p>
          <h3 className="font-display text-2xl leading-tight text-ink">
            <Link href={href} className="hover:text-emerald">
              {p.title}
            </Link>
          </h3>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {p.highlights.slice(0, 3).map((h) => (
              <li key={h} className="rounded-full bg-sand/70 px-2.5 py-1 text-[11px] text-ink/70">
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-end justify-between gap-3 pt-6">
            <div>
              {p.old_price ? <p className="text-xs text-stone line-through">{inr(p.old_price)}</p> : null}
              <p className="font-display text-2xl font-semibold text-emerald">
                {inr(p.price)}
                <span className="ml-1 font-sans text-xs font-normal text-stone">/ person</span>
              </p>
            </div>
            <div className="flex gap-2">
              {settings.whatsapp && <a
                href={waLink(settings.whatsapp, `Hi WaterLeaf! I'm interested in the "${p.title}" package (${p.duration}). Please share details.`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Enquire about ${p.title} on WhatsApp`}
                className="grid h-11 w-11 place-items-center rounded-full bg-[#25D366] text-white transition hover:scale-110"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>}
              <Link href={`${href}#enquire`} className="rounded-full bg-ink px-4 py-3 text-xs font-semibold text-white transition hover:bg-emerald">
                Enquire
              </Link>
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
