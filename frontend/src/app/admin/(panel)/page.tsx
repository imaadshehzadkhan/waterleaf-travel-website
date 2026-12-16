"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, BellRing, Inbox, Map, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { Card, PageHeader, Spinner, STAGES, StageBadge, fmtDate, useLoad } from "@/components/admin/ui";
import { api } from "@/lib/api";
import type { Followup, Stage } from "@/lib/types";

type Stats = {
  cards: Record<string, number>;
  stages: Partial<Record<Stage, number>>;
  sources: Record<string, number>;
  series: { date: string; count: number }[];
  recent_leads: { id: number; name: string; phone: string; stage: Stage; source_type: string; created_at: string; package: string | null }[];
  today_followups: Followup[];
};

export default function DashboardHome() {
  const { data, loading } = useLoad(() => api<Stats>("stats"));
  if (loading || !data) return <Spinner />;
  const c = data.cards;
  const conv = c.total_leads ? Math.round((c.converted / c.total_leads) * 100) : 0;
  const max = Math.max(1, ...data.series.map((s) => s.count));
  const totalStages = Math.max(1, Object.values(data.stages).reduce((a, b) => a + (b ?? 0), 0));
  const hello = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening";

  const tiles = [
    { label: "New leads", value: c.new_leads, Icon: Inbox, href: "/admin/leads/?stage=new", tone: "from-sky-500 to-sky-700" },
    { label: "Enquiries · 7 days", value: c.enquiries_week, Icon: TrendingUp, href: "/admin/leads/", tone: "from-teal to-emerald" },
    { label: "Follow-ups today", value: c.followups_today, Icon: BellRing, href: "/admin/followups/", tone: "from-amber-500 to-orange-600" },
    { label: "Overdue follow-ups", value: c.followups_overdue, Icon: AlertTriangle, href: "/admin/followups/?scope=overdue", tone: "from-rose-500 to-red-700" },
    { label: "Live packages", value: c.live_packages, Icon: Map, href: "/admin/packages/", tone: "from-violet-500 to-indigo-700" },
    { label: "Contacts", value: c.contacts, Icon: Users, href: "/admin/contacts/", tone: "from-zinc-600 to-zinc-900" },
  ];

  return (
    <>
      <PageHeader title={`${hello}${typeof window !== "undefined" && localStorage.getItem("wl_admin_name") ? ", " + localStorage.getItem("wl_admin_name")!.split(" ")[0] : ""}`} sub="Here's what's happening with WaterLeaf today." />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map((t, i) => (
          <motion.div key={t.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Link href={t.href} className={`group relative block overflow-hidden rounded-2xl bg-gradient-to-br ${t.tone} p-5 text-white shadow-lg transition hover:-translate-y-1`}>
              <t.Icon className="absolute -right-3 -bottom-3 h-20 w-20 opacity-15 transition group-hover:scale-110" />
              <p className="text-3xl font-bold">{t.value}</p>
              <p className="mt-1 text-xs font-medium text-white/80">{t.label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-semibold text-ink">Enquiries · last 14 days</h2>
            <span className="text-xs text-stone">Conversion rate: <b className="text-emerald">{conv}%</b></span>
          </div>
          <div className="flex h-48 items-end gap-2">
            {data.series.map((s, i) => (
              <div key={s.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-semibold text-ink opacity-0 transition group-hover:opacity-100">{s.count}</span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(s.count / max) * 100}%` }}
                  transition={{ delay: 0.2 + i * 0.03, type: "spring", damping: 18 }}
                  className="w-full min-h-[3px] rounded-t-lg bg-gradient-to-t from-emerald to-teal"
                />
                <span className="text-[10px] text-stone">{new Date(s.date).getDate()}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-5 font-semibold text-ink">Sales pipeline</h2>
          <div className="space-y-3">
            {STAGES.map((s) => {
              const n = data.stages[s.key] ?? 0;
              return (
                <Link key={s.key} href={`/admin/leads/?stage=${s.key}`} className="block">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-ink">{s.label}</span>
                    <span className="text-stone">{n}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/5">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(n / totalStages) * 100}%` }} transition={{ duration: 1 }} className={`h-full rounded-full ${s.bar}`} />
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="mt-6 border-t border-black/5 pt-4">
            <p className="mb-2 text-xs font-semibold tracking-wide text-stone uppercase">Lead sources</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(data.sources).map(([k, v]) => (
                <span key={k} className="rounded-full bg-sand px-3 py-1 text-xs capitalize">
                  {k}: <b>{v}</b>
                </span>
              ))}
              {!Object.keys(data.sources).length && <span className="text-xs text-stone">No leads yet</span>}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink">Latest enquiries</h2>
            <Link href="/admin/leads/" className="flex items-center gap-1 text-xs font-semibold text-emerald">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="divide-y divide-black/5">
            {data.recent_leads.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{l.name || l.phone}</p>
                  <p className="truncate text-xs text-stone">
                    {l.package || l.source_type} · {fmtDate(l.created_at)}
                  </p>
                </div>
                <StageBadge stage={l.stage} />
              </li>
            ))}
            {!data.recent_leads.length && <li className="py-6 text-center text-sm text-stone">No enquiries yet — they will appear here as soon as someone fills a form.</li>}
          </ul>
        </Card>
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink">Due today & overdue</h2>
            <Link href="/admin/followups/" className="flex items-center gap-1 text-xs font-semibold text-emerald">
              All follow-ups <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="divide-y divide-black/5">
            {data.today_followups.map((f) => {
              const overdue = new Date(f.due_at.replace(" ", "T")) < new Date(new Date().toDateString());
              return (
                <li key={f.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/contacts/?id=${f.contact_id}`} className="truncate font-medium text-ink hover:text-emerald">
                      {f.contact_name}
                    </Link>
                    <p className="truncate text-xs text-stone">
                      <span className="capitalize">{f.type}</span> · {f.note || "No note"}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold whitespace-nowrap ${overdue ? "text-red-600" : "text-amber-600"}`}>{overdue ? "Overdue" : fmtDate(f.due_at).split(",").pop()}</span>
                </li>
              );
            })}
            {!data.today_followups.length && <li className="py-6 text-center text-sm text-stone">You&apos;re all caught up 🎉</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
