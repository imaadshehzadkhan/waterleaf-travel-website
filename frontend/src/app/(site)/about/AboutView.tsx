"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Compass, Gem, Heart, Leaf, Mountain, Users } from "lucide-react";
import { useRef } from "react";
import { Marquee, SeoSync, VideoCta } from "@/components/site/Blocks";
import PageHero from "@/components/site/PageHero";
import { ClipReveal, Counter, ParallaxImage, Reveal, SectionHeading, SplitText, TiltCard } from "@/components/site/motion";
import { useSite } from "@/lib/site";

const VALUES = [
  { Icon: Heart, t: "Warm hospitality", d: "Kashmiri mehmaan-nawazi is in our blood — every guest is family." },
  { Icon: Leaf, t: "Responsible travel", d: "We work with local houseboat owners, drivers and artisans so tourism helps the valley." },
  { Icon: Gem, t: "Uncompromising quality", d: "Every stay and vehicle is personally inspected by our team every season." },
  { Icon: Compass, t: "Honest advice", d: "We'll tell you the right month, the right route and when not to go." },
];

const WHY = [
  { Icon: Mountain, t: "Local expertise", d: "Born and raised in Srinagar, our planners know every valley, season and shortcut." },
  { Icon: Users, t: "Personal trip manager", d: "One dedicated person from first call to final drop — reachable 24/7 on WhatsApp." },
  { Icon: Gem, t: "Handpicked stays", d: "Heritage houseboats, cosy ski lodges and riverside cottages — no surprises." },
];

export default function AboutView() {
  const { settings } = useSite();
  return (
    <>
      <SeoSync page="about" />
      <PageHero eyebrow="Our Story" title="Rooted in the valley we love" text={settings.mission} image="/images/kashmir-meadow.jpg" video="/videos/aerial.mp4" />

      <section className="bg-cream py-28 md:py-40">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="The WaterLeaf story" title={settings.about_title} />
            <Reveal delay={0.1}>
              <p className="mt-8 text-lg leading-relaxed text-stone">{settings.about_text}</p>
              <p className="mt-6 leading-relaxed text-stone">
                Our name comes from the two things that define Kashmir for us — the still water of its lakes and the chinar leaf that turns the valley to fire every autumn.
                WaterLeaf is a promise to show you both: the calm and the colour.
              </p>
            </Reveal>
            {settings.stat_travellers && settings.stat_years && <div className="mt-12 grid grid-cols-2 gap-6 border-t border-black/10 pt-10">
              {[
                { v: <Counter to={Number(settings.stat_travellers) || 0} suffix="+" />, l: "Travellers hosted" },
                { v: <Counter to={Number(settings.stat_years) || 0} />, l: "Years of experience" },
              ].map((s) => (
                <Reveal key={s.l}>
                  <p className="font-display text-4xl text-emerald md:text-5xl">{s.v}</p>
                  <p className="mt-1 text-xs tracking-wider text-stone uppercase">{s.l}</p>
                </Reveal>
              ))}
            </div>}
          </div>
          <div className="grid grid-cols-2 gap-5">
            <ClipReveal src="/images/floating-market.jpg" alt="Floating market on Dal Lake" className="h-80 rounded-[28px]" />
            <ClipReveal src="/images/pahalgam-sheep.jpg" alt="Shepherds in Pahalgam" delay={0.15} className="mt-16 h-80 rounded-[28px]" />
            <ClipReveal src="/images/snow-house.jpg" alt="Snow covered cottage" delay={0.3} className="-mt-16 h-80 rounded-[28px]" />
            <ClipReveal src="/images/leh-palace.jpg" alt="Leh palace" delay={0.45} className="h-80 rounded-[28px]" />
          </div>
        </div>
      </section>

      <Marquee dark items={["Mehmaan-nawazi", "Local experts", "Handpicked stays", "24/7 support", "Honest prices"]} speed={50} />

      {/* Mission & values with 3D flip cards */}
      <section className="bg-cream py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading center eyebrow="Mission & Values" title="What we stand for" text={settings.mission} />
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal key={v.t} delay={i * 0.1}>
                <FlipCard {...v} i={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Local expertise – parallax split */}
      <Expertise />

      <section className="bg-cream py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading eyebrow="Why travellers choose WaterLeaf" title="Trust built one journey at a time" />
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {WHY.map(({ Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 0.12} y={70}>
                <TiltCard className="group h-full">
                  <div className="h-full rounded-[28px] border border-black/5 bg-white p-10 shadow-[0_30px_60px_-30px_rgba(0,0,0,.3)]">
                    <span style={{ transform: "translateZ(60px)" }} className="mb-8 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-teal to-emerald text-white shadow-lg">
                      <Icon className="h-8 w-8" />
                    </span>
                    <h3 style={{ transform: "translateZ(40px)" }} className="font-display text-3xl text-ink">
                      {t}
                    </h3>
                    <p className="mt-4 leading-relaxed text-stone">{d}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <VideoCta />
    </>
  );
}

function FlipCard({ Icon, t, d, i }: { Icon: typeof Heart; t: string; d: string; i: number }) {
  const imgs = ["/images/dal-shikara.jpg", "/images/kashmir-flowers.jpg", "/images/gulmarg-cabin.jpg", "/images/sonamarg-trail.jpg"];
  return (
    <div className="group h-80 [perspective:1200px]">
      <div className="relative h-full w-full rounded-[28px] transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
        <div className="absolute inset-0 overflow-hidden rounded-[28px] [backface-visibility:hidden]">
          <img src={imgs[i % 4]} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-ink/10" />
          <div className="absolute bottom-6 left-6">
            <Icon className="mb-3 h-8 w-8 text-gold" />
            <h3 className="font-display text-2xl text-white">{t}</h3>
            <p className="mt-1 text-xs tracking-widest text-white/60 uppercase">Hover to read</p>
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col justify-center rounded-[28px] bg-ink p-8 text-white [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <Icon className="mb-5 h-10 w-10 text-gold" />
          <h3 className="font-display text-2xl">{t}</h3>
          <p className="mt-3 leading-relaxed text-white/70">{d}</p>
        </div>
      </div>
    </div>
  );
}

function Expertise() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [120, -120]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-60, 160]);
  const rot = useTransform(scrollYProgress, [0, 1], [-8, 8]);
  return (
    <section ref={ref} className="relative overflow-hidden bg-ink py-32 text-white md:py-44">
      <div className="absolute inset-0 opacity-25">
        <ParallaxImage src="/images/sonamarg-peaks.jpg" alt="" className="h-full w-full" />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2">
        <div className="relative h-[520px]" style={{ perspective: 1200 }}>
          <motion.img style={{ y: y1, rotateY: rot }} src="/images/pahalgam-valley.jpg" alt="Pahalgam valley" className="absolute top-0 left-0 h-[70%] w-[65%] rounded-[30px] object-cover shadow-2xl" />
          <motion.img style={{ y: y2, rotateY: rot }} src="/images/ladakh-road.jpg" alt="Road to Ladakh" className="absolute right-0 bottom-0 h-[60%] w-[55%] rounded-[30px] object-cover shadow-2xl ring-8 ring-ink" />
        </div>
        <div>
          <p className="mb-4 text-xs font-semibold tracking-[0.35em] text-gold uppercase">Local expertise</p>
          <h2 className="font-display text-5xl leading-tight md:text-6xl">
            <SplitText text="We don't just sell Kashmir. We live it." />
          </h2>
          <Reveal delay={0.2}>
            <ul className="mt-10 space-y-6">
              {[
                ["The right season", "Tulips in April, meadows in July, chinars in October, powder snow in January — we'll match your dates to the valley."],
                ["The right pace", "Altitude, road conditions and rest days built into every itinerary, especially for Ladakh."],
                ["The right people", "Drivers, guides and hosts we've known for years — who treat you like their own guests."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span className="font-display text-3xl text-gold">0{i + 1}</span>
                  <div>
                    <p className="text-xl font-semibold">{t}</p>
                    <p className="mt-1 text-white/65">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
