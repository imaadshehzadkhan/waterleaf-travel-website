"use client";

import { ArrowDown, ArrowUp, Inbox, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Btn, Card, Drawer, Field, PageHeader, Spinner, Toggle, useLoad, useToast } from "@/components/admin/ui";
import { api } from "@/lib/api";
import type { FormDef, FormField } from "@/lib/types";

const TYPES: FormField["type"][] = ["text", "tel", "email", "date", "number", "textarea", "select"];

export default function FormsAdmin() {
  const toast = useToast();
  const { data, loading, reload } = useLoad(() => api<{ items: FormDef[] }>("forms").then((r) => r.items));
  const [edit, setEdit] = useState<FormDef | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!edit) return;
    setBusy(true);
    try {
      await api("form.save", { body: edit });
      toast("Form saved — the website uses the new fields immediately");
      setEdit(null);
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "err");
    } finally {
      setBusy(false);
    }
  };
  const del = async (f: FormDef) => {
    if (!confirm(`Delete "${f.name}"? Existing submissions stay in Leads.`)) return;
    try {
      await api("form.delete", { body: { id: f.id } });
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "err");
    }
  };
  const setField = (i: number, patch: Partial<FormField>) => edit && setEdit({ ...edit, fields: edit.fields.map((f, k) => (k === i ? { ...f, ...patch } : f)) });
  const move = (i: number, d: -1 | 1) => {
    if (!edit) return;
    const f = [...edit.fields];
    const j = i + d;
    if (j < 0 || j >= f.length) return;
    [f[i], f[j]] = [f[j], f[i]];
    setEdit({ ...edit, fields: f });
  };

  return (
    <>
      <PageHeader title="Form Management" sub="Control the fields, confirmation message and alert email of every website form.">
        <Btn
          variant="gold"
          onClick={() =>
            setEdit({ id: 0, slug: "", name: "New campaign form", confirmation_message: "Thank you! We'll be in touch shortly.", notify_email: "", is_active: 1, fields: [{ name: "name", label: "Name", type: "text", required: true }, { name: "phone", label: "Phone", type: "tel", required: true }] })
          }
        >
          <Plus className="h-4 w-4" /> New form
        </Btn>
      </PageHeader>
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data?.map((f) => (
            <Card key={f.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-ink">{f.name}</p>
                  <p className="text-xs text-stone">
                    slug: <code>{f.slug}</code> · {f.fields.length} fields
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${f.is_active ? "bg-emerald-100 text-emerald-700" : "bg-zinc-200 text-zinc-600"}`}>{f.is_active ? "Active" : "Off"}</span>
              </div>
              <div className="mt-4 flex gap-6 text-sm">
                <div>
                  <p className="text-2xl font-bold text-ink">{f.submissions}</p>
                  <p className="text-xs text-stone">submissions</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-sky-600">{f.unread}</p>
                  <p className="text-xs text-stone">new</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-xs text-stone">“{f.confirmation_message}”</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/admin/leads/?form_id=${f.id}`} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-black/10 hover:bg-black/5">
                  <Inbox className="h-3.5 w-3.5" /> Submissions
                </Link>
                <Btn variant="ghost" className="!px-3 !py-1.5 text-xs" onClick={() => setEdit(JSON.parse(JSON.stringify(f)))}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Btn>
                {!["contact", "package-enquiry"].includes(f.slug) && (
                  <Btn variant="danger" className="!px-3 !py-1.5 text-xs" onClick={() => del(f)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Btn>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-8 text-sm text-stone">
        <p className="font-semibold text-ink">Using campaign forms</p>
        <p className="mt-1">
          Add <code>?utm_source=instagram&amp;utm_campaign=winter-offer</code> to any website link you share. Every enquiry from that link is tagged with the campaign so you can filter leads by where they came from.
        </p>
      </Card>

      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit form" : "New form"} wide>
        {edit && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Form name">
                <input className="field" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              </Field>
              <Field label="Alert email" hint="Leave blank to use the main admin email">
                <input className="field" type="email" value={edit.notify_email ?? ""} onChange={(e) => setEdit({ ...edit, notify_email: e.target.value })} />
              </Field>
              <Field label="Confirmation message" className="sm:col-span-2">
                <input className="field" value={edit.confirmation_message} onChange={(e) => setEdit({ ...edit, confirmation_message: e.target.value })} />
              </Field>
              <Toggle checked={!!edit.is_active} onChange={(v) => setEdit({ ...edit, is_active: v ? 1 : 0 })} label="Form is active" />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-stone uppercase">Fields</p>
              <div className="space-y-2">
                {edit.fields.map((f, i) => (
                  <div key={i} className="grid grid-cols-12 items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-black/5">
                    <input className="field col-span-4" placeholder="Label" value={f.label} onChange={(e) => setField(i, { label: e.target.value })} />
                    <input className="field col-span-3" placeholder="key" value={f.name} onChange={(e) => setField(i, { name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") })} />
                    <select className="field col-span-2" value={f.type} onChange={(e) => setField(i, { type: e.target.value as FormField["type"] })}>
                      {TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                    <label className="col-span-1 flex items-center gap-1 text-xs">
                      <input type="checkbox" checked={f.required} onChange={(e) => setField(i, { required: e.target.checked })} /> Req.
                    </label>
                    <div className="col-span-2 flex justify-end gap-1">
                      <button type="button" onClick={() => move(i, -1)} className="p-1 text-stone hover:text-ink" aria-label="Move up">
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => move(i, 1)} className="p-1 text-stone hover:text-ink" aria-label="Move down">
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setEdit({ ...edit, fields: edit.fields.filter((_, k) => k !== i) })} className="p-1 text-stone hover:text-red-600" aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {f.type === "select" && (
                      <input className="field col-span-12" placeholder="Options, comma separated" value={(f.options ?? []).join(", ")} onChange={(e) => setField(i, { options: e.target.value.split(",").map((s) => s.trim()) })} />
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="mt-3 flex items-center gap-1 text-sm font-semibold text-emerald" onClick={() => setEdit({ ...edit, fields: [...edit.fields, { name: `field_${edit.fields.length + 1}`, label: "New field", type: "text", required: false }] })}>
                <Plus className="h-4 w-4" /> Add field
              </button>
              <p className="mt-3 text-xs text-stone">Tip: keep fields keyed <code>name</code>, <code>phone</code>, <code>email</code>, <code>travel_date</code>, <code>travellers</code> and <code>message</code> so they map straight into Leads and Contacts.</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-black/10 pt-4">
              <Btn variant="ghost" onClick={() => setEdit(null)}>
                Cancel
              </Btn>
              <Btn variant="gold" loading={busy} onClick={save}>
                Save form
              </Btn>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
