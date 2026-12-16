"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, Check, Clock, MapPin, Phone, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import EnquiryForm from "@/components/site/EnquiryForm";
import PackageCard from "@/components/site/PackageCard";
import { WhatsAppIcon } from "@/components/site/SocialIcons";
import { ClipReveal, Reveal, SectionHeading, SplitText } from "@/components/site/motion";
import { asset } from "@/lib/api";
import { SITE_URL } from "@/lib/config";
import { inr, telLink, useSite, waLink } from "@/lib/site";

export default function PackageDetail() {
  const slug = useSearchParams().get("slug") || "";
  const { packages, settings, live } = useSite();
  const p = packages.find((x) => x.slug === slug);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.3]);
  const tlRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: tl } = useScroll({ target: tlRef, offset: ["start 70%", "end 60%"] });

  useEffect(() => {
    if (p) {
      document.title = `${p.title} — ${p.duration} | WaterLeaf Travel`;
      document.querySelector('meta[name="description"]')?.setAttribute("content", p.summary);
    }
  }, [p]);

  if (!p) {
    return (
      <section className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-white">
        <p className="font-display text-5xl">{live ? "Package not found" : "Loading…"}</p>
        <Link href="/packages/" className="mt-8 rounded-full bg-gold px-7 py-3 font-semibold text-ink">
          Browse all packages
        </Link>
      </section>
    );
  }

  const wa = waLink(settings.whatsapp, `Hi WaterLeaf! I'm interested in "${p.title}" (${p.duration}, from ${inr(p.price)}). Please share availability and the best price.`);
  const related = packages.filter((x) => x.id !== p.id).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: p.title,
    description: p.summary,
    image: SITE_URL + p.image,
    touristType: p.category,
    itinerary: { "@type": "ItemList", itemListElement: p.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: `Day ${d.day}: ${d.title}`, description: d.desc })) },
    offers: { "@type": "Offer", price: p.price, priceCurrency: "INR", availability: "https://schema.org/InStock", url: `${SITE_URL}/packages/view/?slug=${p.slug}` },
    provider: { "@type": "TravelAgency", name: settings.site_name, telephone: settings.phone || undefined },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section ref={heroRef} className="grain relative flex h-[88vh] min-h-[600px] items-end overflow-hidden bg-ink">
        <motion.img style={{ y: imgY, scale: imgScale }} src={asset(p.image)} alt={p.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/20" />
        <div className="relative mx-auto w-full max-w-7xl px-6 pb-16">
          <Link href="/packages/" className="mb-8 inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All packages
          </Link>
          <div className="flex flex-wrap gap-2">
            {p.category && <span className="glass rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider text-white uppercase">{p.category}</span>}
            {!!p.is_seasonal && (
              <span className="flex items-center gap-1 rounded-full bg-gold px-4 py-1.5 text-xs font-bold text-ink uppercase">
                <Sparkles className="h-3 w-3" /> Seasonal offer
              </span>
            )}
          </div>
          <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[1.02] text-white md:text-7xl">
            <SplitText text={p.title} stagger={0.07} />
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-6 flex flex-wrap gap-6 text-white/80">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gold" /> {p.duration}
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gold" /> {p.destination}
            </span>
          </motion.div>
        </div>
      </section>

      <section className="bg-cream py-20">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[1fr_400px]">
          <div className="space-y-20">
            <Reveal>
              <p className="font-display text-2xl leading-relaxed text-ink md:text-3xl">{p.summary}</p>
            </Reveal>

            <div>
              <h2 className="mb-8 font-display text-4xl text-ink">Highlights</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {p.highlights.map((h, i) => (
                  <Reveal key={h} delay={i * 0.06}>
                    <div className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/20 font-display text-gold">{i + 1}</span>
                      <p className="pt-1.5 font-medium text-ink">{h}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            {p.gallery?.length > 0 && (
              <div className="grid grid-cols-3 gap-4">
                {p.gallery.slice(0, 3).map((g, i) => (
                  <ClipReveal key={g} src={asset(g)} alt={`${p.title} photo ${i + 1}`} delay={i * 0.12} className="aspect-[3/4] rounded-3xl" />
                ))}
              </div>
            )}

            <div ref={tlRef}>
              <h2 className="mb-10 font-display text-4xl text-ink">Day-by-day itinerary</h2>
              <div className="relative pl-12">
                <div className="absolute top-2 bottom-2 left-[15px] w-[2px] bg-black/10" />
                <motion.div style={{ scaleY: tl }} className="absolute top-2 bottom-2 left-[15px] w-[2px] origin-top bg-gradient-to-b from-teal to-gold" />
                <div className="space-y-10">
                  {p.itinerary.map((d, i) => (
                    <Reveal key={i} delay={0.05}>
                      <div className="relative">
                        <span className="absolute top-0 -left-12 grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-bold text-gold ring-4 ring-cream">{d.day}</span>
                        <p className="text-xs font-semibold tracking-widest text-emerald uppercase">Day {d.day}</p>
                        <h3 className="mt-1 font-display text-2xl text-ink">{d.title}</h3>
                        <p className="mt-2 leading-relaxed text-stone">{d.desc}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Reveal>
                <div className="h-full rounded-3xl bg-white p-8 ring-1 ring-black/5">
                  <h3 className="mb-5 font-display text-2xl text-ink">Inclusions</h3>
                  <ul className="space-y-3">
                    {p.inclusions.map((x) => (
                      <li key={x} className="flex gap-3 text-stone">
                        <Check className="mt-0.5 h-5 w-5 shrink-0 text-teal" /> {x}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="h-full rounded-3xl bg-white p-8 ring-1 ring-black/5">
                  <h3 className="mb-5 font-display text-2xl text-ink">Exclusions</h3>
                  <ul className="space-y-3">
                    {p.exclusions.map((x) => (
                      <li key={x} className="flex gap-3 text-stone">
                        <X className="mt-0.5 h-5 w-5 shrink-0 text-red-400" /> {x}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Sticky booking card */}
          <aside id="enquire" className="scroll-mt-28">
            <div className="sticky top-28 overflow-hidden rounded-[32px] bg-ink p-8 text-white shadow-2xl">
              <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-emerald/40 blur-3xl" />
              <div className="relative">
                <p className="text-xs tracking-widest text-white/50 uppercase">Starting from</p>
                <div className="mt-1 flex items-end gap-3">
                  <p className="font-display text-5xl text-gold">{inr(p.price)}</p>
                  {p.old_price ? <p className="pb-2 text-white/40 line-through">{inr(p.old_price)}</p> : null}
                </div>
                <p className="text-sm text-white/50">per person · twin sharing</p>
                <div className="mt-6 flex gap-3 *:flex-1">
                  {settings.whatsapp && <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 text-sm font-semibold text-white transition hover:brightness-110">
                    <WhatsAppIcon className="h-5 w-5" /> WhatsApp
                  </a>}
                  {settings.phone && <a href={telLink(settings.phone)} className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 py-3.5 text-sm font-semibold ring-1 ring-white/15 transition hover:bg-white/20">
                    <Phone className="h-4 w-4" /> Call now
                  </a>}
                </div>
                <div className="my-7 h-px bg-white/10" />
                <p className="mb-4 font-display text-xl">Get the best price</p>
                <EnquiryForm slug="package-enquiry" packageId={p.id} variant="dark" compact submitLabel="Request Quote" />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-sand/50 py-24">
          <div className="mx-auto max-w-7xl px-6">
            <SectionHeading eyebrow="You may also like" title="More journeys from the valley" />
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {related.map((r, i) => (
                <Reveal key={r.id} delay={i * 0.1}>
                  <PackageCard p={r} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
