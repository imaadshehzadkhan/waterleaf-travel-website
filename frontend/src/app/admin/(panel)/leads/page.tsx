"use client";

import { Download, Mail, Phone, Search, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Btn, Card, Drawer, Empty, Field, PageHeader, Spinner, STAGES, StageBadge, fmtDate, useLoad, useToast } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/site/SocialIcons";
import { api, downloadCsv } from "@/lib/api";
import { intlPhone, waLink } from "@/lib/site";
import type { FormDef, Lead, Package, Stage } from "@/lib/types";

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <LeadsAdmin />
    </Suspense>
  );
}

function LeadsAdmin() {
  const params = useSearchParams();
  const toast = useToast();
  const [f, setF] = useState({ q: "", stage: params.get("stage") || "", source_type: "", form_id: params.get("form_id") || "", package_id: "", from: "", to: "" });
  const [applied, setApplied] = useState(f);
  const { data, loading, reload, setData } = useLoad(() => api<{ items: Lead[] }>("leads", { query: applied }).then((r) => r.items), [applied]);
  const forms = useLoad(() => api<{ items: FormDef[] }>("forms").then((r) => r.items)).data ?? [];
  const pkgs = useLoad(() => api<{ items: Package[] }>("packages").then((r) => r.items)).data ?? [];
  const [sel, setSel] = useState<Lead | null>(null);
  const [fu, setFu] = useState({ due_at: "", type: "call", note: "" });

  const setStage = async (l: Lead, stage: Stage) => {
    await api("lead.update", { body: { id: l.id, stage } });
    setData((d) => d?.map((x) => (x.id === l.id ? { ...x, stage } : x)) ?? null);
    if (sel?.id === l.id) setSel({ ...l, stage });
    toast(`Moved to ${STAGES.find((s) => s.key === stage)?.label}`);
  };
  const saveNotes = async () => {
    if (!sel) return;
    await api("lead.update", { body: { id: sel.id, notes: sel.notes ?? "" } });
    setData((d) => d?.map((x) => (x.id === sel.id ? { ...x, notes: sel.notes } : x)) ?? null);
    toast("Notes saved");
  };
  const addFollowup = async () => {
    if (!sel?.contact_id || !fu.due_at) return toast("Pick a date and time", "err");
    await api("followup.save", { body: { contact_id: sel.contact_id, lead_id: sel.id, ...fu } });
    toast("Follow-up scheduled");
    setFu({ due_at: "", type: "call", note: "" });
  };
  const del = async (l: Lead) => {
    if (!confirm("Delete this enquiry permanently?")) return;
    await api("lead.delete", { body: { id: l.id } });
    setSel(null);
    reload();
  };

  return (
    <>
      <PageHeader title="Leads & Enquiries" sub="Every website submission in one organised inbox. Move leads through your pipeline.">
        <Btn variant="ghost" onClick={() => downloadCsv("leads.export", applied, `waterleaf-leads-${new Date().toISOString().slice(0, 10)}.csv`).catch(() => toast("Export failed", "err"))}>
          <Download className="h-4 w-4" /> Export to spreadsheet
        </Btn>
      </PageHeader>

      {/* Pipeline quick filter */}
      <div className="mb-4 flex flex-wrap gap-2">
        {[{ key: "", label: "All" }, ...STAGES].map((s) => (
          <button
            key={s.key}
            onClick={() => {
              const n = { ...f, stage: s.key };
              setF(n);
              setApplied(n);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${applied.stage === s.key ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-black/10 hover:bg-black/5"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <Card className="mb-6">
        <form
          className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]"
          onSubmit={(e) => {
            e.preventDefault();
            setApplied(f);
          }}
        >
          <label className="relative sm:col-span-2">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
            <input className="field !pl-9" placeholder="Search name, phone, email…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
          </label>
          <select className="field" value={f.source_type} onChange={(e) => setF({ ...f, source_type: e.target.value })}>
            <option value="">Any source</option>
            <option value="form">Website form</option>
            <option value="package">Package page</option>
            <option value="campaign">Campaign</option>
          </select>
          <select className="field" value={f.form_id} onChange={(e) => setF({ ...f, form_id: e.target.value })}>
            <option value="">Any form</option>
            {forms.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
          <select className="field" value={f.package_id} onChange={(e) => setF({ ...f, package_id: e.target.value })}>
            <option value="">Any package</option>
            {pkgs.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
          <input className="field" type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} title="From date" />
          <input className="field" type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} title="To date" />
          <Btn type="submit">Filter</Btn>
        </form>
      </Card>

      <Card className="!p-0 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : !data?.length ? (
          <Empty text="No enquiries match these filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand/60 text-xs tracking-wide text-stone uppercase">
                <tr>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Came from</th>
                  <th className="px-4 py-3">Travel</th>
                  <th className="px-4 py-3">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {data.map((l) => (
                  <tr key={l.id} onClick={() => setSel(l)} className={`cursor-pointer transition hover:bg-gold/5 ${l.stage === "new" ? "font-semibold" : ""}`}>
                    <td className="px-4 py-3 whitespace-nowrap text-stone">{fmtDate(l.created_at)}</td>
                    <td className="px-4 py-3 text-ink">{l.name || "—"}</td>
                    <td className="px-4 py-3 text-stone">
                      <div>{l.phone}</div>
                      <div className="text-xs">{l.email}</div>
                    </td>
                    <td className="px-4 py-3 text-stone">
                      <div className="text-ink">{l.package || l.form}</div>
                      <div className="text-xs capitalize">
                        {l.source_type}
                        {l.utm_campaign ? ` · ${l.utm_campaign}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-stone">
                      {l.travel_date || "—"}
                      {l.travellers ? ` · ${l.travellers} pax` : ""}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select value={l.stage} onChange={(e) => setStage(l, e.target.value as Stage)} className="rounded-lg border border-black/10 bg-white px-2 py-1 text-xs">
                        {STAGES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={`Enquiry #${sel?.id ?? ""}`}>
        {sel && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-2xl text-ink">{sel.name || "Unnamed"}</p>
                <p className="text-sm text-stone">{fmtDate(sel.created_at)}</p>
              </div>
              <StageBadge stage={sel.stage} />
            </div>
            <div className="flex flex-wrap gap-2">
              {sel.phone && (
                <a href={`tel:${sel.phone}`} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-black/10">
                  <Phone className="h-4 w-4 text-emerald" /> Call
                </a>
              )}
              {sel.phone && (
                <a href={waLink(intlPhone(sel.phone), `Hi ${sel.name}, this is WaterLeaf Travel regarding your enquiry${sel.package ? ` for ${sel.package}` : ""}.`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-[#25D366] px-3 py-2 text-sm text-white">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              )}
              {sel.email && (
                <a href={`mailto:${sel.email}`} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-black/10">
                  <Mail className="h-4 w-4 text-emerald" /> Email
                </a>
              )}
              {sel.contact_id && (
                <Link href={`/admin/contacts/?id=${sel.contact_id}`} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-black/10">
                  <User className="h-4 w-4 text-emerald" /> Contact history
                </Link>
              )}
            </div>
            <Card>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {Object.entries(sel.data || {})
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className={k === "message" ? "col-span-2" : ""}>
                      <dt className="text-xs text-stone capitalize">{k.replace(/_/g, " ")}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
                <div>
                  <dt className="text-xs text-stone">Form</dt>
                  <dd>{sel.form}</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone">Package</dt>
                  <dd>{sel.package || "—"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-stone">Page</dt>
                  <dd className="break-all">{sel.source_page || "—"}</dd>
                </div>
              </dl>
            </Card>
            <Field label="Stage">
              <div className="flex flex-wrap gap-2">
                {STAGES.map((s) => (
                  <button key={s.key} onClick={() => setStage(sel, s.key)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${sel.stage === s.key ? "bg-ink text-white" : s.cls}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Internal notes">
              <textarea className="field" rows={3} value={sel.notes ?? ""} onChange={(e) => setSel({ ...sel, notes: e.target.value })} />
              <Btn variant="ghost" className="mt-2 !py-1.5 text-xs" onClick={saveNotes}>
                Save notes
              </Btn>
            </Field>
            {sel.contact_id && (
              <Card>
                <p className="mb-3 text-sm font-semibold text-ink">Schedule a follow-up</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="field" type="datetime-local" value={fu.due_at} onChange={(e) => setFu({ ...fu, due_at: e.target.value })} />
                  <select className="field" value={fu.type} onChange={(e) => setFu({ ...fu, type: e.target.value })}>
                    <option value="call">Call</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="meeting">Meeting</option>
                  </select>
                  <input className="field sm:col-span-2" placeholder="Note (e.g. send revised quote)" value={fu.note} onChange={(e) => setFu({ ...fu, note: e.target.value })} />
                </div>
                <Btn className="mt-3" onClick={addFollowup}>
                  Add reminder
                </Btn>
              </Card>
            )}
            <Btn variant="danger" onClick={() => del(sel)}>
              <Trash2 className="h-4 w-4" /> Delete enquiry
            </Btn>
          </div>
        )}
      </Drawer>
    </>
  );
}
