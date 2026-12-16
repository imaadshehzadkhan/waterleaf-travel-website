"use client";

import { Eye, EyeOff, Pencil, Plus, Sparkles, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { Btn, Card, Drawer, Empty, Field, ImageInput, ListEditor, PageHeader, Spinner, Toggle, useLoad, useToast } from "@/components/admin/ui";
import { api, asset } from "@/lib/api";
import { inr } from "@/lib/site";
import type { ItineraryDay, Package } from "@/lib/types";

const blank = (): Partial<Package> => ({
  title: "",
  slug: "",
  destination: "",
  category: "",
  duration: "",
  price: 0,
  old_price: null,
  image: "",
  gallery: [],
  summary: "",
  highlights: [""],
  inclusions: [""],
  exclusions: [""],
  itinerary: [{ day: 1, title: "", desc: "" }],
  is_featured: 0,
  is_seasonal: 0,
  status: "draft",
  sort_order: 0,
});

export default function PackagesAdmin() {
  const toast = useToast();
  const { data, loading, reload } = useLoad(() => api<{ items: Package[] }>("packages").then((r) => r.items));
  const [edit, setEdit] = useState<Partial<Package> | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!edit) return;
    setSaving(true);
    try {
      await api("package.save", { body: edit });
      toast("Package saved");
      setEdit(null);
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "err");
    } finally {
      setSaving(false);
    }
  };
  const toggleStatus = async (p: Package) => {
    await api("package.status", { body: { id: p.id, status: p.status === "published" ? "draft" : "published" } });
    toast(p.status === "published" ? "Package unpublished" : "Package is now live");
    reload();
  };
  const quick = async (p: Package, patch: Partial<Package>) => {
    await api("package.save", { body: { ...p, ...patch } });
    reload();
  };
  const del = async (p: Package) => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone. Leads for this package are kept.`)) return;
    await api("package.delete", { body: { id: p.id } });
    toast("Package deleted");
    reload();
  };

  const set = <K extends keyof Package>(k: K, v: Package[K]) => setEdit((e) => ({ ...e, [k]: v }));

  return (
    <>
      <PageHeader title="Tour Packages" sub="Add, edit, publish and feature the packages shown on the website.">
        <Btn variant="gold" onClick={() => setEdit(blank())}>
          <Plus className="h-4 w-4" /> New package
        </Btn>
      </PageHeader>

      {loading ? (
        <Spinner />
      ) : !data?.length ? (
        <Card>
          <Empty text="No packages yet. Create your first one." />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((p) => (
            <Card key={p.id} className="!p-0 overflow-hidden">
              <div className="relative h-40">
                <img src={asset(p.image)} alt="" className="h-full w-full object-cover" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${p.status === "published" ? "bg-emerald text-white" : "bg-zinc-800/80 text-white"}`}>{p.status === "published" ? "Live" : "Draft"}</span>
                  {!!p.is_featured && <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink">★ Featured</span>}
                  {!!p.is_seasonal && <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-ink">Offer</span>}
                </div>
              </div>
              <div className="p-4">
                <p className="font-semibold text-ink">{p.title}</p>
                <p className="text-xs text-stone">
                  {p.duration} · {inr(p.price)} · {p.leads ?? 0} leads
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Btn variant="ghost" className="!px-3 !py-1.5 text-xs" onClick={() => setEdit({ ...p, highlights: p.highlights.length ? p.highlights : [""] })}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Btn>
                  <Btn variant="ghost" className="!px-3 !py-1.5 text-xs" onClick={() => toggleStatus(p)}>
                    {p.status === "published" ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {p.status === "published" ? "Unpublish" : "Publish"}
                  </Btn>
                  <Btn variant="ghost" className="!px-3 !py-1.5 text-xs" onClick={() => quick(p, { is_featured: p.is_featured ? 0 : 1 })} title="Show on homepage">
                    <Star className={`h-3.5 w-3.5 ${p.is_featured ? "fill-gold text-gold" : ""}`} />
                  </Btn>
                  <Btn variant="ghost" className="!px-3 !py-1.5 text-xs" onClick={() => quick(p, { is_seasonal: p.is_seasonal ? 0 : 1 })} title="Mark as seasonal offer">
                    <Sparkles className={`h-3.5 w-3.5 ${p.is_seasonal ? "text-gold" : ""}`} />
                  </Btn>
                  <Btn variant="danger" className="!px-3 !py-1.5 text-xs" onClick={() => del(p)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Btn>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit package" : "New package"} wide>
        {edit && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" className="sm:col-span-2">
                <input className="field" value={edit.title} onChange={(e) => set("title", e.target.value)} />
              </Field>
              <Field label="URL slug" hint="Leave blank to generate from the title">
                <input className="field" value={edit.slug} onChange={(e) => set("slug", e.target.value)} />
              </Field>
              <Field label="Category" hint="e.g. Honeymoon, Family, Adventure">
                <input className="field" value={edit.category} onChange={(e) => set("category", e.target.value)} />
              </Field>
              <Field label="Destinations">
                <input className="field" value={edit.destination} onChange={(e) => set("destination", e.target.value)} placeholder="Srinagar · Gulmarg" />
              </Field>
              <Field label="Duration">
                <input className="field" value={edit.duration} onChange={(e) => set("duration", e.target.value)} placeholder="4 Nights / 5 Days" />
              </Field>
              <Field label="Price (₹ per person)">
                <input className="field" type="number" value={edit.price ?? 0} onChange={(e) => set("price", Number(e.target.value))} />
              </Field>
              <Field label="Old price (optional, shown struck-through)">
                <input className="field" type="number" value={edit.old_price ?? ""} onChange={(e) => set("old_price", e.target.value === "" ? null : Number(e.target.value))} />
              </Field>
              <Field label="Display order">
                <input className="field" type="number" value={edit.sort_order ?? 0} onChange={(e) => set("sort_order", Number(e.target.value))} />
              </Field>
              <div className="flex flex-wrap items-end gap-5 pb-2">
                <Toggle checked={edit.status === "published"} onChange={(v) => set("status", v ? "published" : "draft")} label="Published" />
                <Toggle checked={!!edit.is_featured} onChange={(v) => set("is_featured", v ? 1 : 0)} label="Featured on homepage" />
                <Toggle checked={!!edit.is_seasonal} onChange={(v) => set("is_seasonal", v ? 1 : 0)} label="Seasonal offer" />
              </div>
            </div>
            <Field label="Cover image">
              <ImageInput value={edit.image ?? ""} onChange={(v) => set("image", v)} />
            </Field>
            <Field label="Summary">
              <textarea className="field" rows={3} value={edit.summary} onChange={(e) => set("summary", e.target.value)} />
            </Field>
            <div className="grid gap-6 sm:grid-cols-3">
              <Field label="Highlights">
                <ListEditor value={edit.highlights ?? []} onChange={(v) => set("highlights", v)} />
              </Field>
              <Field label="Inclusions">
                <ListEditor value={edit.inclusions ?? []} onChange={(v) => set("inclusions", v)} />
              </Field>
              <Field label="Exclusions">
                <ListEditor value={edit.exclusions ?? []} onChange={(v) => set("exclusions", v)} />
              </Field>
            </div>
            <Field label="Extra photos">
              <div className="space-y-3">
                {(edit.gallery ?? []).map((g, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="flex-1">
                      <ImageInput value={g} onChange={(v) => set("gallery", (edit.gallery ?? []).map((x, k) => (k === i ? v : x)))} />
                    </div>
                    <button type="button" className="p-2 text-stone hover:text-red-600" onClick={() => set("gallery", (edit.gallery ?? []).filter((_, k) => k !== i))} aria-label="Remove photo">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button type="button" className="flex items-center gap-1 text-sm font-semibold text-emerald" onClick={() => set("gallery", [...(edit.gallery ?? []), ""])}>
                  <Plus className="h-4 w-4" /> Add photo
                </button>
              </div>
            </Field>
            <Field label="Itinerary">
              <div className="space-y-3">
                {(edit.itinerary ?? []).map((d, i) => {
                  const upd = (patch: Partial<ItineraryDay>) => set("itinerary", (edit.itinerary ?? []).map((x, k) => (k === i ? { ...x, ...patch } : x)));
                  return (
                    <div key={i} className="rounded-xl bg-white p-3 ring-1 ring-black/5">
                      <div className="flex gap-2">
                        <input className="field !w-20" type="number" value={d.day} onChange={(e) => upd({ day: Number(e.target.value) })} />
                        <input className="field" placeholder="Day title" value={d.title} onChange={(e) => upd({ title: e.target.value })} />
                        <button type="button" className="px-2 text-stone hover:text-red-600" onClick={() => set("itinerary", (edit.itinerary ?? []).filter((_, k) => k !== i))} aria-label="Remove day">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea className="field mt-2" rows={2} placeholder="What happens this day" value={d.desc} onChange={(e) => upd({ desc: e.target.value })} />
                    </div>
                  );
                })}
                <button type="button" className="flex items-center gap-1 text-sm font-semibold text-emerald" onClick={() => set("itinerary", [...(edit.itinerary ?? []), { day: (edit.itinerary?.length ?? 0) + 1, title: "", desc: "" }])}>
                  <Plus className="h-4 w-4" /> Add day
                </button>
              </div>
            </Field>
            <div className="sticky bottom-0 -mx-6 flex justify-end gap-2 border-t border-black/10 bg-cream px-6 py-4">
              <Btn variant="ghost" onClick={() => setEdit(null)}>
                Cancel
              </Btn>
              <Btn variant="gold" loading={saving} onClick={save}>
                Save package
              </Btn>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
