"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Award, HeartHandshake, Headphones, MapPinned, ShieldCheck, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { FaqList, Marquee, SeoSync, Testimonials, VideoCta } from "@/components/site/Blocks";
import EnquiryForm from "@/components/site/EnquiryForm";
import MountainJourney from "@/components/site/MountainJourney";
import PackageCard from "@/components/site/PackageCard";
import { WhatsAppIcon } from "@/components/site/SocialIcons";
import { ClipReveal, Counter, Magnetic, ParallaxImage, Reveal, SectionHeading, SplitText, TiltCard } from "@/components/site/motion";
import { asset } from "@/lib/api";
import { SITE_URL } from "@/lib/config";
import { useSite, waLink } from "@/lib/site";
import type { Faq, Package } from "@/lib/types";

import SceneGate from "@/components/three/SceneGate";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });
const RingCarousel = dynamic(() => import("@/components/three/RingCarousel"), { ssr: false });

/** Packages and FAQs shown on this page, described for search engines and AI assistants. */
function homeJsonLd(packages: Package[], faqs: Faq[]) {
  const business = { "@id": `${SITE_URL}/#business` };
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Kashmir and Ladakh tour packages",
        itemListElement: packages.map((p, i) => {
          const url = `${SITE_URL}/packages/view/?slug=${p.slug}`;
          return {
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "TouristTrip", name: p.title, description: p.summary, url, image: new URL(p.image, SITE_URL).href, provider: business, offers: { "@type": "Offer", price: p.price, priceCurrency: "INR", url } },
          };
        }),
      },
      { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) },
    ],
  }).replace(/</g, "\\u003c");
}

export default function HomeView() {
  const { settings, packages, gallery, testimonials, faqs } = useSite();
  const featured = packages.filter((p) => p.is_featured).slice(0, 6);
  const shown = featured.length ? featured : packages.slice(0, 6);
  const offerPkg = packages.find((p) => p.is_seasonal);

  return (
    <>
      <SeoSync page="home" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: homeJsonLd(shown, faqs.slice(0, 4)) }} />
      <Hero />
      <Marquee items={["Srinagar", "Gulmarg", "Pahalgam", "Sonamarg", "Doodhpathri", "Leh", "Nubra", "Pangong"]} />

      {/* ───────────── Brand intro ───────────── */}
      <section className="relative overflow-hidden bg-cream py-28 md:py-40">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2">
          <div className="relative h-[560px] md:h-[640px]">
            <ClipReveal src="/images/dal-houseboat.jpg" alt="Houseboats on Dal Lake" className="absolute top-0 left-0 h-[78%] w-[72%] rounded-[36px] shadow-2xl" />
            <ClipReveal src="/images/gulmarg-gondola.jpg" alt="Gulmarg gondola" delay={0.25} className="absolute right-0 bottom-0 h-[52%] w-[54%] rounded-[30px] border-8 border-cream shadow-2xl" />
            {settings.stat_years && settings.since_year && (<motion.div
              initial={{ scale: 0, rotate: -40 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", delay: 0.6 }}
              className="absolute top-[58%] left-[52%] grid h-32 w-32 -translate-x-1/2 place-items-center rounded-full bg-ink text-center text-white shadow-2xl"
            >
              <motion.svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 18, ease: "linear" }}>
                <defs>
                  <path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                </defs>
                <text fontSize="8.4" fill="#d9a94e" letterSpacing="3">
                  <textPath href="#circ">LOCAL EXPERTS · SINCE {settings.since_year} · KASHMIR ·</textPath>
                </text>
              </motion.svg>
              <span className="font-display text-3xl">{settings.stat_years}+</span>
            </motion.div>)}
          </div>
          <div>
            <SectionHeading eyebrow="Welcome to WaterLeaf" title={settings.about_title} text={settings.about_text} />
            <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {[
                { show: settings.stat_travellers, v: <Counter to={Number(settings.stat_travellers) || 0} suffix="+" />, l: "Happy travellers" },
                { show: true, v: <Counter to={packages.length} />, l: "Curated packages" },
                { show: settings.stat_years, v: <Counter to={Number(settings.stat_years) || 0} />, l: "Years in the valley" },
                { show: settings.stat_rating, v: `${settings.stat_rating}★`, l: "Average rating" },
              ].filter((c) => c.show).map((c, i) => (
                <Reveal key={c.l} delay={i * 0.1}>
                  <p className="font-display text-4xl text-emerald">{c.v}</p>
                  <p className="mt-1 text-xs tracking-wider text-stone uppercase">{c.l}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.3}>
              <Link href="/about/" className="group mt-12 inline-flex items-center gap-3 font-semibold text-ink">
                Our story
                <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white transition group-hover:translate-x-2 group-hover:bg-emerald">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── 3D flight ───────────── */}
      <MountainJourney />

      {/* ───────────── Featured packages ───────────── */}
      <section className="relative bg-cream py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading eyebrow="Featured Tour Packages" title="Journeys our travellers love most" />
            <Reveal>
              <Link href="/packages/" className="group inline-flex items-center gap-2 rounded-full border border-ink/15 px-6 py-3 font-semibold transition hover:bg-ink hover:text-white">
                View all packages <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.12} y={80}>
                <PackageCard p={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Seasonal offer ───────────── */}
      <Offer
        title={settings.offer_title}
        text={settings.offer_text}
        badge={settings.offer_badge}
        link={settings.offer_link || (offerPkg ? `/packages/view/?slug=${offerPkg.slug}` : "/packages/")}
        image={offerPkg?.image ? asset(offerPkg.image) : "/images/gulmarg-ski.jpg"}
      />

      {/* ───────────── Experiences (horizontal scroll) ───────────── */}
      <Experiences />

      {/* ───────────── Why WaterLeaf ───────────── */}
      <section className="bg-cream py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading center eyebrow="Why travellers choose us" title="Local hearts. Five-star care." text={settings.mission} />
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { Icon: MapPinned, t: "Born in Kashmir", d: "Our team lives here. You get insider routes, timings and stays — not a call-centre script." },
              { Icon: ShieldCheck, t: "Safe & verified", d: "Hand-picked houseboats, hotels and drivers we have worked with for years." },
              { Icon: Headphones, t: "24/7 on WhatsApp", d: "A real person on call throughout your trip, from pick-up to drop." },
              { Icon: HeartHandshake, t: "Honest pricing", d: "Transparent quotes with no hidden charges. Pay 30% to confirm." },
            ].map(({ Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 0.1} y={60}>
                <TiltCard className="group h-full" max={14}>
                  <div className="relative h-full overflow-hidden rounded-[28px] bg-white p-8 shadow-[0_20px_50px_-30px_rgba(0,0,0,.4)] ring-1 ring-black/5 transition-colors duration-500 group-hover:bg-ink">
                    <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-teal/10 transition-all duration-700 group-hover:scale-[3] group-hover:bg-emerald/30" />
                    <div style={{ transform: "translateZ(50px)" }} className="relative">
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald/10 text-emerald transition group-hover:rotate-12 group-hover:bg-gold group-hover:text-ink">
                        <Icon className="h-7 w-7" />
                      </span>
                      <h3 className="mt-6 font-display text-2xl text-ink transition group-hover:text-white">{t}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-stone transition group-hover:text-white/70">{d}</p>
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── 3D gallery ring ───────────── */}
      <GalleryRing items={gallery.slice(0, 12).map((g) => ({ image: asset(g.image), caption: g.caption }))} />

      {/* ───────────── Testimonials ───────────── */}
      {testimonials.length > 0 && <section className="relative overflow-hidden bg-ink py-28 md:py-36">
        <div className="absolute top-0 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-emerald/20 blur-[140px]" />
        <div className="relative mx-auto max-w-7xl px-6">
          <SectionHeading center light eyebrow="Traveller stories" title="Words from the valley" />
          <div className="mt-20">
            <Testimonials items={testimonials} />
          </div>
        </div>
      </section>}

      {/* ───────────── FAQ + quick enquiry ───────────── */}
      <section className="bg-cream py-28 md:py-36">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <SectionHeading eyebrow="Good to know" title="Questions before you pack" />
            <div className="mt-12">
              <FaqList items={faqs.slice(0, 4)} />
            </div>
          </div>
          <Reveal y={60}>
            <div className="sticky top-28 rounded-[32px] bg-ink p-8 shadow-2xl md:p-10">
              <p className="text-xs font-semibold tracking-[0.35em] text-gold uppercase">Free trip planning</p>
              <h3 className="mt-3 mb-8 font-display text-3xl text-white">Tell us your dream trip</h3>
              <EnquiryForm variant="dark" slug="contact" compact submitLabel="Get My Free Itinerary" />
            </div>
          </Reveal>
        </div>
      </section>

      <VideoCta />
    </>
  );
}

/* ────────────────────────────────────────────────────────────── */

function Hero() {
  const { settings } = useSite();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const radius = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[680px] bg-cream">
      <motion.div style={{ scale, borderRadius: radius }} className="grain relative h-full overflow-hidden bg-ink">
        <motion.div style={{ y: videoY }} className="absolute inset-0">
          <video
            src={settings.hero_video || "/videos/hero-valley.mp4"}
            poster={settings.hero_poster || "/images/dal-houseboat.jpg"}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full scale-110 object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
        <div className="absolute inset-0">
          <SceneGate delay={3200}>
            <HeroScene />
          </SceneGate>
        </div>

        <motion.div style={{ y: textY, opacity: textOpacity }} className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6 pt-20">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.3, duration: 0.8 }} className="mb-6 flex items-center gap-3 text-xs font-semibold tracking-[0.4em] text-gold uppercase">
            <Sparkles className="h-4 w-4" /> {settings.hero_eyebrow}
          </motion.p>
          <h1 className="max-w-5xl font-display text-[13vw] leading-[0.95] font-medium text-white md:text-8xl lg:text-[7.5rem]">
            <SplitText text={settings.hero_title} delay={2.2} stagger={0.09} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3, duration: 0.8 }} className="mt-8 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
            {settings.hero_subtitle}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3.2, duration: 0.8 }} className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link href="/packages/" className="group flex items-center gap-3 rounded-full bg-gold py-2 pr-2 pl-7 font-semibold text-ink shadow-[0_20px_50px_-10px_rgba(217,169,78,.8)] transition hover:bg-gold-soft">
                Explore Packages
                <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white transition group-hover:rotate-[-45deg]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </Magnetic>
            {settings.whatsapp && <Magnetic>
              <a href={waLink(settings.whatsapp, "Hi WaterLeaf! I'd like to plan a Kashmir trip.")} target="_blank" rel="noopener noreferrer" className="glass flex items-center gap-2 rounded-full px-7 py-4 font-semibold text-white">
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> Enquire on WhatsApp
              </a>
            </Magnetic>}
          </motion.div>
        </motion.div>

        {/* Quick callback card (campaign lead form) */}
        <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 3.4, duration: 1 }} className="glass-dark absolute right-28 bottom-10 hidden w-80 rounded-3xl p-6 xl:block">
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
            <Award className="h-4 w-4 text-gold" /> Free callback in 2 hours
          </p>
          <p className="mb-4 text-xs text-white/60">Leave your number — a Kashmir expert will call you.</p>
          <EnquiryForm slug="quick-callback" variant="dark" compact submitLabel="Call Me Back" />
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.6 }} className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.4em] text-white/60 uppercase">
          Scroll
          <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
            <ArrowDown className="h-4 w-4" />
          </motion.span>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Offer({ title, text, badge, link, image }: { title: string; text: string; badge: string; link: string; image: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-25, 0, 25]);
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [12, 0, -12]);
  const imgY = useTransform(scrollYProgress, [0, 1], [80, -80]);
  return (
    <section ref={ref} className="relative overflow-hidden bg-forest py-28 md:py-36">
      <div className="absolute inset-0 opacity-30">
        <ParallaxImage src="/images/snow-range.jpg" alt="" className="h-full w-full" speed={0.2} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/90 to-forest/40" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-1.5 text-xs font-bold tracking-wider text-ink uppercase">
              <Sparkles className="h-3.5 w-3.5" /> {badge}
            </span>
          </Reveal>
          <h2 className="mt-6 font-display text-5xl leading-tight text-white md:text-7xl">
            <SplitText text={title} />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-lg text-lg text-white/75">{text}</p>
            <Magnetic className="mt-10">
              <Link href={link} className="inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 font-semibold text-ink transition hover:bg-gold">
                Grab the offer <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
          </Reveal>
        </div>
        <div style={{ perspective: 1200 }} className="relative h-[460px]">
          <motion.div style={{ rotateY, rotateX, y: imgY, transformStyle: "preserve-3d" }} className="absolute inset-0">
            <img src={image} alt={title} className="absolute inset-0 h-full w-full rounded-[36px] object-cover shadow-[0_50px_100px_-20px_rgba(0,0,0,.7)]" />
            <div style={{ transform: "translateZ(80px)" }} className="glass absolute -bottom-6 -left-6 rounded-3xl p-6 text-white">
              <p className="text-xs tracking-widest text-white/70 uppercase">Limited season</p>
              <p className="font-display text-4xl">{badge}</p>
            </div>
            <div style={{ transform: "translateZ(120px)" }} className="absolute -top-6 -right-4 grid h-24 w-24 place-items-center rounded-full bg-gold text-center font-display text-sm leading-tight text-ink shadow-2xl">
              Book
              <br />
              now
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const EXPERIENCES = [
  { t: "Shikara at sunset", d: "Glide across Dal Lake as the mountains turn gold.", img: "/images/dal-sunset.jpg" },
  { t: "Gondola to the clouds", d: "Up to 13,000 ft on Gulmarg's legendary cable car.", img: "/images/gulmarg-ski.jpg" },
  { t: "Floating markets", d: "Dawn trade of lotus roots and saffron on the water.", img: "/images/floating-market.jpg" },
  { t: "Meadow treks", d: "Walk with shepherds through Aru and Betaab valleys.", img: "/images/kashmir-hiker.jpg" },
  { t: "Pony trails in snow", d: "Winter rides through silent pine forests.", img: "/images/snow-horses.jpg" },
  { t: "Monasteries of Leh", d: "Prayer flags, butter lamps and Himalayan silence.", img: "/images/leh-monastery.jpg" },
];

function Experiences() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["2%", "-68%"]);
  return (
    <section ref={ref} className="relative h-[320vh] bg-ink">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-12 w-full max-w-7xl px-6">
          <SectionHeading light eyebrow="Signature experiences" title="Moments you'll talk about for years" />
        </div>
        <motion.div style={{ x }} className="flex gap-8 pl-6 md:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          {EXPERIENCES.map((e, i) => (
            <ExperienceCard key={e.t} e={e} i={i} progress={scrollYProgress} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function ExperienceCard({ e, i, progress }: { e: (typeof EXPERIENCES)[number]; i: number; progress: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const rotate = useTransform(progress, [0, 1], [i % 2 ? 6 : -6, i % 2 ? -6 : 6]);
  return (
    <motion.article style={{ rotateY: rotate, transformPerspective: 1000 }} className="group relative h-[52vh] w-[78vw] shrink-0 overflow-hidden rounded-[32px] md:w-[34vw]">
      <img src={e.img} alt={e.t} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[1.5s] group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
      <span className="absolute top-6 left-6 font-display text-6xl text-white/30">0{i + 1}</span>
      <div className="absolute right-6 bottom-6 left-6 translate-y-4 transition duration-500 group-hover:translate-y-0">
        <h3 className="font-display text-3xl text-white">{e.t}</h3>
        <p className="mt-2 text-white/70 opacity-0 transition duration-500 group-hover:opacity-100">{e.d}</p>
      </div>
    </motion.article>
  );
}

function GalleryRing({ items }: { items: { image: string; caption: string }[] }) {
  const [caption, setCaption] = useState<string | null>(null);
  return (
    <section className="relative overflow-hidden bg-ink py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading center light eyebrow="Gallery in 3D" title="Spin through the valley" text="Drag to spin the ring. Every photo is a place our travellers have stood." />
      </div>
      <div className="relative h-[520px] cursor-grab active:cursor-grabbing md:h-[620px]" data-cursor>
        <SceneGate>
          <RingCarousel items={items} onHover={setCaption} />
        </SceneGate>
        <motion.p animate={{ opacity: caption ? 1 : 0, y: caption ? 0 : 10 }} className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-ink">
          {caption ?? " "}
        </motion.p>
      </div>
      <div className="text-center">
        <Link href="/gallery/" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3 text-white transition hover:bg-white hover:text-ink">
          Open full gallery <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
