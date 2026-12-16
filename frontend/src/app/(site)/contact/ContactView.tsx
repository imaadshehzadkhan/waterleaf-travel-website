"use client";

import { motion } from "framer-motion";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SeoSync } from "@/components/site/Blocks";
import EnquiryForm from "@/components/site/EnquiryForm";
import PageHero from "@/components/site/PageHero";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from "@/components/site/SocialIcons";
import { Reveal, TiltCard } from "@/components/site/motion";
import { telLink, useSite, waLink } from "@/lib/site";

export default function ContactView() {
  const { settings } = useSite();
  const cards = [
    { Icon: Phone, t: "Call us", v: settings.phone, href: telLink(settings.phone) },
    { Icon: WhatsAppIcon, t: "WhatsApp", v: "Chat instantly", href: waLink(settings.whatsapp, "Hi WaterLeaf! I'd like to plan a trip.") },
    { Icon: Mail, t: "Email", v: settings.email, href: `mailto:${settings.email}` },
    { Icon: Clock, t: "Hours", v: settings.hours, href: undefined },
  ];
  const shown = cards.filter((c) => (c.t === "WhatsApp" ? settings.whatsapp : c.v));
  return (
    <>
      <SeoSync page="contact" />
      <PageHero eyebrow="Contact Us" title="Let's plan your journey" text="Tell us your dates and dreams — a local travel expert will design your perfect itinerary, free of charge." image="/images/dal-mountains.jpg" video="/videos/dal-lake.mp4" />

      <section className="relative -mt-20 bg-transparent pb-10">
        <div className="relative mx-auto grid max-w-7xl gap-5 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map(({ Icon, t, v, href }, i) => (
            <Reveal key={t} delay={i * 0.08}>
              <TiltCard className="group h-full">
                <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex h-full items-center gap-4 rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink text-gold transition group-hover:rotate-12 group-hover:bg-gold group-hover:text-ink">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-xs tracking-widest text-stone uppercase">{t}</span>
                    <span className="block font-semibold [overflow-wrap:anywhere] text-ink">{v}</span>
                  </span>
                </a>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-cream py-20 md:py-28">
        <div className={`mx-auto grid gap-12 px-6 ${settings.map_embed || settings.address ? "max-w-7xl lg:grid-cols-[1.1fr_1fr]" : "max-w-4xl"}`}>
          <Reveal y={60}>
            <div className="rounded-[36px] bg-white p-8 shadow-[0_40px_80px_-40px_rgba(0,0,0,.35)] ring-1 ring-black/5 md:p-12">
              <p className="text-xs font-semibold tracking-[0.35em] text-emerald uppercase">Enquiry form</p>
              <h2 className="mt-3 mb-8 font-display text-4xl text-ink md:text-5xl">Tell us about your trip</h2>
              <EnquiryForm slug="contact" submitLabel="Send My Enquiry" />
            </div>
          </Reveal>
          {(settings.map_embed || settings.address) && <div className="flex flex-col gap-6">
            {settings.map_embed && <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-[36px] shadow-xl ring-1 ring-black/5">
                <iframe title="WaterLeaf Travel location on Google Maps" src={settings.map_embed} className="h-[380px] w-full border-0 grayscale-[30%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              </div>
            </Reveal>}
            {settings.address && <Reveal delay={0.2}>
              <div className="relative overflow-hidden rounded-[36px] bg-ink p-8 text-white">
                <motion.div className="absolute -right-10 -bottom-10 h-48 w-48 rounded-full bg-emerald/40 blur-3xl" animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 6 }} />
                <p className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" />
                  <span>
                    <span className="block font-display text-2xl">Visit our office</span>
                    <span className="mt-1 block text-white/70">{settings.address}</span>
                  </span>
                </p>
                <div className="relative mt-8 flex gap-3">
                  {[
                    { href: settings.instagram, Icon: InstagramIcon, l: "Instagram" },
                    { href: settings.facebook, Icon: FacebookIcon, l: "Facebook" },
                    { href: settings.youtube, Icon: YoutubeIcon, l: "YouTube" },
                  ]
                    .filter((s) => s.href)
                    .map(({ href, Icon, l }) => (
                      <a key={l} href={href} target="_blank" rel="noopener noreferrer" aria-label={l} className="grid h-12 w-12 place-items-center rounded-full bg-white/10 transition hover:-translate-y-1 hover:bg-gold hover:text-ink">
                        <Icon className="h-5 w-5" />
                      </a>
                    ))}
                </div>
              </div>
            </Reveal>}
          </div>}
        </div>
      </section>
    </>
  );
}
