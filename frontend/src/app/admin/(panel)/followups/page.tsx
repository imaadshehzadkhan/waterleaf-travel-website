"use client";

import { CheckCircle2, Phone, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Btn, Card, Drawer, Empty, Field, PageHeader, Spinner, fmtDate, useLoad, useToast } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/site/SocialIcons";
import { api } from "@/lib/api";
import { intlPhone, waLink } from "@/lib/site";
import type { Contact, Followup } from "@/lib/types";

const TABS = [
  { key: "today", label: "Today" },
  { key: "overdue", label: "Overdue" },
  { key: "upcoming", label: "Upcoming" },
  { key: "done", label: "Completed" },
  { key: "all", label: "All" },
];

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <Followups />
    </Suspense>
  );
}

function Followups() {
  const params = useSearchParams();
  const toast = useToast();
  const [scope, setScope] = useState(params.get("scope") || "today");
  const { data, loading, reload } = useLoad(() => api<{ items: Followup[] }>("followups", { query: { scope } }).then((r) => r.items), [scope]);
  const [adding, setAdding] = useState(false);

  const complete = async (f: Followup) => {
    const outcome = prompt("Outcome (optional) — e.g. 'Interested, sending quote':") ?? "";
    await api("followup.complete", { body: { id: f.id, outcome } });
    toast("Marked as done and logged to history");
    reload();
  };
  const del = async (f: Followup) => {
    if (!confirm("Delete this reminder?")) return;
    await api("followup.delete", { body: { id: f.id } });
    reload();
  };
  const today = new Date(new Date().toDateString());

  return (
    <>
      <PageHeader title="Customer Follow-ups" sub="Never miss a call-back. Reminders, history and outcomes in one place.">
        <Btn variant="gold" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> New reminder
        </Btn>
      </PageHeader>
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setScope(t.key)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${scope === t.key ? "bg-ink text-white" : "bg-white ring-1 ring-black/10 hover:bg-black/5"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {loading ? (
        <Spinner />
      ) : !data?.length ? (
        <Card>
          <Empty text={scope === "today" ? "Nothing due today. 🎉" : "No follow-ups here."} />
        </Card>
      ) : (
        <div className="grid gap-3">
          {data.map((f) => {
            const due = new Date(f.due_at.replace(" ", "T"));
            const overdue = f.status === "pending" && due < today;
            return (
              <Card key={f.id} className={`flex flex-col justify-between gap-4 md:flex-row md:items-center ${overdue ? "!ring-red-200" : ""}`}>
                <div className="flex items-start gap-4">
                  <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${f.status === "done" ? "bg-zinc-300" : overdue ? "bg-red-500" : "bg-amber-400"}`} />
                  <div>
                    <Link href={`/admin/contacts/?id=${f.contact_id}`} className="font-semibold text-ink hover:text-emerald">
                      {f.contact_name}
                    </Link>
                    <p className="text-sm text-stone">
                      <span className="capitalize">{f.type}</span> · {fmtDate(f.due_at)} {overdue && <b className="text-red-600">· overdue</b>}
                    </p>
                    {f.note && <p className="mt-1 text-sm text-ink">{f.note}</p>}
                    {f.completed_at && <p className="text-xs text-stone">Completed {fmtDate(f.completed_at)}</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  {f.contact_phone && (
                    <>
                      <a href={`tel:${f.contact_phone}`} className="grid h-10 w-10 place-items-center rounded-xl bg-white ring-1 ring-black/10" aria-label="Call">
                        <Phone className="h-4 w-4 text-emerald" />
                      </a>
                      <a href={waLink(intlPhone(f.contact_phone), `Hi ${f.contact_name}, this is WaterLeaf Travel following up on your trip plans.`)} target="_blank" rel="noopener noreferrer" className="grid h-10 w-10 place-items-center rounded-xl bg-[#25D366] text-white" aria-label="WhatsApp">
                        <WhatsAppIcon className="h-4 w-4" />
                      </a>
                    </>
                  )}
                  {f.status === "pending" && (
                    <Btn onClick={() => complete(f)}>
                      <CheckCircle2 className="h-4 w-4" /> Done
                    </Btn>
                  )}
                  <Btn variant="danger" onClick={() => del(f)} aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Btn>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <Drawer open={adding} onClose={() => setAdding(false)} title="New follow-up">
        {adding && (
          <NewFollowup
            onDone={() => {
              setAdding(false);
              reload();
            }}
          />
        )}
      </Drawer>
    </>
  );
}

function NewFollowup({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const contacts = useLoad(() => api<{ items: Contact[] }>("contacts").then((r) => r.items)).data ?? [];
  const [f, setF] = useState({ contact_id: "", due_at: "", type: "call", note: "" });
  const [q, setQ] = useState("");
  const list = contacts.filter((c) => (c.name + c.phone + c.email).toLowerCase().includes(q.toLowerCase())).slice(0, 50);
  const save = async () => {
    if (!f.contact_id || !f.due_at) return toast("Choose a contact and date", "err");
    await api("followup.save", { body: f });
    toast("Reminder added");
    onDone();
  };
  return (
    <div className="space-y-4">
      <Field label="Contact">
        <input className="field mb-2" placeholder="Search contacts…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field" size={6} value={f.contact_id} onChange={(e) => setF({ ...f, contact_id: e.target.value })}>
          {list.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name || "Unnamed"} — {c.phone || c.email}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Due">
          <input className="field" type="datetime-local" value={f.due_at} onChange={(e) => setF({ ...f, due_at: e.target.value })} />
        </Field>
        <Field label="Type">
          <select className="field" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
            <option value="call">Call</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="meeting">Meeting</option>
          </select>
        </Field>
      </div>
      <Field label="Note">
        <textarea className="field" rows={3} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      </Field>
      <Btn variant="gold" onClick={save}>
        Save reminder
      </Btn>
    </div>
  );
}
