"use client";

import { CheckCircle2, Download, MessageSquare, Phone, Plus, Search, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Btn, Card, Drawer, Empty, Field, PageHeader, Spinner, StageBadge, fmtDate, useLoad, useToast } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/site/SocialIcons";
import { api, downloadCsv } from "@/lib/api";
import { intlPhone, waLink } from "@/lib/site";
import type { Contact, Followup, Interaction, Lead } from "@/lib/types";

type Detail = { contact: Contact; leads: Lead[]; interactions: Interaction[]; followups: Followup[] };

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <ContactsAdmin />
    </Suspense>
  );
}

function ContactsAdmin() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [applied, setApplied] = useState({ q: "", status: "" });
  const { data, loading, reload } = useLoad(() => api<{ items: Contact[] }>("contacts", { query: applied }).then((r) => r.items), [applied]);
  const [openId, setOpenId] = useState<number | null>(params.get("id") ? Number(params.get("id")) : null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const id = params.get("id");
    if (id) setOpenId(Number(id));
  }, [params]);

  const close = () => {
    setOpenId(null);
    setCreating(false);
    if (params.get("id")) router.replace("/admin/contacts/");
    reload();
  };

  return (
    <>
      <PageHeader title="Contacts" sub="Central database of enquirers and customers with full history.">
        <Btn variant="ghost" onClick={() => downloadCsv("contacts.export", applied, `waterleaf-contacts-${new Date().toISOString().slice(0, 10)}.csv`).catch(() => toast("Export failed", "err"))}>
          <Download className="h-4 w-4" /> Export
        </Btn>
        <Btn variant="gold" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Add contact
        </Btn>
      </PageHeader>

      <Card className="mb-6">
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            setApplied({ q, status });
          }}
        >
          <label className="relative flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
            <input className="field !pl-9" placeholder="Search name, phone, email, city, interest…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <select className="field sm:!w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All contacts</option>
            <option value="enquirer">Enquirers</option>
            <option value="customer">Customers</option>
          </select>
          <Btn type="submit">Search</Btn>
        </form>
      </Card>

      <Card className="!p-0 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : !data?.length ? (
          <Empty text="No contacts yet. They're created automatically from website enquiries." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand/60 text-xs tracking-wide text-stone uppercase">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone / Email</th>
                  <th className="px-4 py-3">Interests</th>
                  <th className="px-4 py-3">Enquiries</th>
                  <th className="px-4 py-3">Last activity</th>
                  <th className="px-4 py-3">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {data.map((c) => (
                  <tr key={c.id} onClick={() => setOpenId(c.id)} className="cursor-pointer hover:bg-gold/5">
                    <td className="px-4 py-3 font-medium text-ink">
                      {c.name || "—"}
                      {c.city && <div className="text-xs font-normal text-stone">{c.city}</div>}
                    </td>
                    <td className="px-4 py-3 text-stone">
                      <div>{c.phone}</div>
                      <div className="text-xs">{c.email}</div>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-xs text-stone">{c.interests || "—"}</td>
                    <td className="px-4 py-3 text-center">{c.enquiries}</td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-stone">{fmtDate(c.last_enquiry || c.updated_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${c.status === "customer" ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-700"}`}>{c.status === "customer" ? "Customer" : "Enquirer"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer open={openId !== null || creating} onClose={close} title={creating ? "New contact" : "Contact"} wide>
        {creating ? <ContactForm onSaved={(id) => { setCreating(false); setOpenId(id); }} /> : openId !== null ? <ContactDetail id={openId} onDeleted={close} /> : null}
      </Drawer>
    </>
  );
}

function ContactForm({ initial, onSaved }: { initial?: Contact; onSaved: (id: number) => void }) {
  const toast = useToast();
  const [c, setC] = useState<Partial<Contact>>(initial ?? { name: "", phone: "", email: "", city: "", interests: "", notes: "", status: "enquirer" });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const r = await api<{ id: number }>("contact.save", { body: c });
      toast("Contact saved");
      onSaved(r.id);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "err");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Name">
        <input className="field" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
      </Field>
      <Field label="Phone">
        <input className="field" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} />
      </Field>
      <Field label="Email">
        <input className="field" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} />
      </Field>
      <Field label="City">
        <input className="field" value={c.city} onChange={(e) => setC({ ...c, city: e.target.value })} />
      </Field>
      <Field label="Travel interests" className="sm:col-span-2">
        <input className="field" value={c.interests} onChange={(e) => setC({ ...c, interests: e.target.value })} placeholder="Honeymoon, Gulmarg, snow…" />
      </Field>
      <Field label="Notes" className="sm:col-span-2">
        <textarea className="field" rows={3} value={c.notes ?? ""} onChange={(e) => setC({ ...c, notes: e.target.value })} />
      </Field>
      <Field label="Type">
        <select className="field" value={c.status} onChange={(e) => setC({ ...c, status: e.target.value as Contact["status"] })}>
          <option value="enquirer">Enquirer</option>
          <option value="customer">Customer</option>
        </select>
      </Field>
      <div className="flex items-end justify-end">
        <Btn variant="gold" loading={busy} onClick={save}>
          Save contact
        </Btn>
      </div>
    </div>
  );
}

function ContactDetail({ id, onDeleted }: { id: number; onDeleted: () => void }) {
  const toast = useToast();
  const { data, loading, reload } = useLoad(() => api<Detail>("contact", { query: { id } }), [id]);
  const [editing, setEditing] = useState(false);
  const [log, setLog] = useState({ type: "call", note: "" });
  const [fu, setFu] = useState({ due_at: "", type: "call", note: "" });

  if (loading || !data) return <Spinner />;
  const c = data.contact;

  const addLog = async () => {
    if (!log.note.trim()) return;
    await api("interaction.add", { body: { contact_id: id, ...log } });
    setLog({ type: "call", note: "" });
    toast("Logged");
    reload();
  };
  const addFu = async () => {
    if (!fu.due_at) return toast("Pick a date", "err");
    await api("followup.save", { body: { contact_id: id, ...fu } });
    setFu({ due_at: "", type: "call", note: "" });
    toast("Follow-up scheduled");
    reload();
  };
  const complete = async (f: Followup) => {
    const outcome = prompt("Outcome of this follow-up (optional):") ?? "";
    await api("followup.complete", { body: { id: f.id, outcome } });
    reload();
  };
  const del = async () => {
    if (!confirm(`Delete ${c.name || "this contact"} and their follow-up history? Their enquiries stay in Leads.`)) return;
    await api("contact.delete", { body: { id } });
    toast("Contact deleted");
    onDeleted();
  };

  if (editing)
    return (
      <ContactForm
        initial={c}
        onSaved={() => {
          setEditing(false);
          reload();
        }}
      />
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-display text-3xl text-ink">{c.name || "Unnamed"}</p>
          <p className="text-sm text-stone">
            {c.phone} {c.email && `· ${c.email}`} {c.city && `· ${c.city}`}
          </p>
          <p className="mt-1 text-xs text-stone">Added {fmtDate(c.created_at)} · Source: {c.source || "—"}</p>
        </div>
        <div className="flex gap-2">
          {c.phone && (
            <a href={`tel:${c.phone}`} className="grid h-10 w-10 place-items-center rounded-xl bg-white ring-1 ring-black/10" aria-label="Call">
              <Phone className="h-4 w-4 text-emerald" />
            </a>
          )}
          {c.phone && (
            <a href={waLink(intlPhone(c.phone), `Hi ${c.name}, this is WaterLeaf Travel.`)} target="_blank" rel="noopener noreferrer" className="grid h-10 w-10 place-items-center rounded-xl bg-[#25D366] text-white" aria-label="WhatsApp">
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          )}
          <Btn variant="ghost" onClick={() => setEditing(true)}>
            Edit
          </Btn>
          <Btn variant="danger" onClick={del}>
            <Trash2 className="h-4 w-4" />
          </Btn>
        </div>
      </div>
      {(c.interests || c.notes) && (
        <Card>
          {c.interests && (
            <p className="text-sm">
              <span className="text-stone">Interests: </span>
              {c.interests}
            </p>
          )}
          {c.notes && <p className="mt-2 text-sm whitespace-pre-line text-ink">{c.notes}</p>}
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <p className="mb-3 text-sm font-semibold text-ink">Follow-ups</p>
          <ul className="space-y-2">
            {data.followups.map((f) => (
              <li key={f.id} className={`flex items-start justify-between gap-2 rounded-xl p-3 text-sm ${f.status === "done" ? "bg-black/[0.03] text-stone line-through" : "bg-amber-50"}`}>
                <div>
                  <p className="font-medium capitalize">
                    {f.type} · {fmtDate(f.due_at)}
                  </p>
                  {f.note && <p className="text-xs">{f.note}</p>}
                </div>
                {f.status === "pending" && (
                  <button onClick={() => complete(f)} className="text-emerald" title="Mark done">
                    <CheckCircle2 className="h-5 w-5" />
                  </button>
                )}
              </li>
            ))}
            {!data.followups.length && <li className="text-xs text-stone">No follow-ups scheduled.</li>}
          </ul>
          <div className="mt-4 space-y-2 border-t border-black/5 pt-4">
            <div className="grid grid-cols-2 gap-2">
              <input className="field" type="datetime-local" value={fu.due_at} onChange={(e) => setFu({ ...fu, due_at: e.target.value })} />
              <select className="field" value={fu.type} onChange={(e) => setFu({ ...fu, type: e.target.value })}>
                <option value="call">Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="meeting">Meeting</option>
              </select>
            </div>
            <input className="field" placeholder="Reminder note" value={fu.note} onChange={(e) => setFu({ ...fu, note: e.target.value })} />
            <Btn className="w-full" onClick={addFu}>
              Schedule reminder
            </Btn>
          </div>
        </Card>

        <Card>
          <p className="mb-3 text-sm font-semibold text-ink">Log a call, message or note</p>
          <div className="space-y-2">
            <select className="field" value={log.type} onChange={(e) => setLog({ ...log, type: e.target.value })}>
              <option value="call">📞 Call</option>
              <option value="whatsapp">💬 WhatsApp / message</option>
              <option value="email">✉️ Email</option>
              <option value="meeting">🤝 Meeting</option>
              <option value="note">📝 Note</option>
            </select>
            <textarea className="field" rows={3} placeholder="What was discussed?" value={log.note} onChange={(e) => setLog({ ...log, note: e.target.value })} />
            <Btn className="w-full" onClick={addLog}>
              <MessageSquare className="h-4 w-4" /> Add to history
            </Btn>
          </div>
        </Card>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-ink">Timeline</p>
        <ol className="relative space-y-4 border-l-2 border-black/10 pl-6">
          {[
            ...data.leads.map((l) => ({ at: l.created_at, kind: "lead" as const, l })),
            ...data.interactions.map((i) => ({ at: i.created_at, kind: "int" as const, i })),
          ]
            .sort((a, b) => (a.at < b.at ? 1 : -1))
            .map((e, k) => (
              <li key={k} className="relative">
                <span className={`absolute top-1 -left-[31px] h-4 w-4 rounded-full ring-4 ring-cream ${e.kind === "lead" ? "bg-gold" : "bg-emerald"}`} />
                {e.kind === "lead" ? (
                  <div className="rounded-xl bg-white p-3 text-sm ring-1 ring-black/5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-ink">Enquiry · {e.l.package || e.l.form}</p>
                      <StageBadge stage={e.l.stage} />
                    </div>
                    <p className="text-xs text-stone">{fmtDate(e.at)}</p>
                    {e.l.message && <p className="mt-1 text-stone">{e.l.message}</p>}
                    {(e.l.travel_date || e.l.travellers) && (
                      <p className="mt-1 text-xs text-stone">
                        Travel: {e.l.travel_date || "—"} · {e.l.travellers || "?"} pax
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-sm">
                    <p className="font-medium text-ink capitalize">
                      {e.i.type} <span className="font-normal text-stone">· {fmtDate(e.at)} · {e.i.created_by}</span>
                    </p>
                    <p className="text-stone">{e.i.note}</p>
                  </div>
                )}
              </li>
            ))}
          {!data.leads.length && !data.interactions.length && <li className="text-sm text-stone">No history yet.</li>}
        </ol>
      </div>
    </div>
  );
}
