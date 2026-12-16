"use client";

import { motion } from "framer-motion";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { Btn, Card, Drawer, Field, ImageInput, PageHeader, Spinner, Toggle, useLoad, useToast } from "@/components/admin/ui";
import { api, asset } from "@/lib/api";
import type { Faq, GalleryItem, Settings, Testimonial } from "@/lib/types";

const TABS = ["Homepage", "About", "Contact & Social", "SEO", "Gallery", "Testimonials", "FAQs"] as const;
type Tab = (typeof TABS)[number];

type FieldDef = { k: string; label: string; area?: boolean; image?: boolean; hint?: string };
const GROUPS: Partial<Record<Tab, FieldDef[]>> = {
  Homepage: [
    { k: "hero_eyebrow", label: "Hero small heading" },
    { k: "hero_title", label: "Hero title" },
    { k: "hero_subtitle", label: "Hero subtitle", area: true },
    { k: "hero_video", label: "Hero video URL", hint: "MP4 file path, e.g. /videos/hero-valley.mp4" },
    { k: "hero_poster", label: "Hero poster image (shown while video loads)", image: true },
    { k: "offer_title", label: "Seasonal offer title" },
    { k: "offer_badge", label: "Offer badge (e.g. Save 20%)" },
    { k: "offer_text", label: "Offer text", area: true },
    { k: "offer_link", label: "Offer button link", hint: "e.g. /packages/view/?slug=gulmarg-winter-snow-adventure" },
    { k: "stat_travellers", label: "Stat: happy travellers" },
    { k: "stat_years", label: "Stat: years in business" },
    { k: "stat_rating", label: "Stat: average rating" },
    { k: "since_year", label: "Founded in (year)" },
  ],
  About: [
    { k: "about_title", label: "About heading" },
    { k: "about_text", label: "Brand story", area: true },
    { k: "mission", label: "Mission statement", area: true },
  ],
  "Contact & Social": [
    { k: "site_name", label: "Business name" },
    { k: "tagline", label: "Tagline" },
    { k: "phone", label: "Phone (click-to-call)" },
    { k: "whatsapp", label: "WhatsApp number", hint: "Digits with country code, e.g. 919876543210" },
    { k: "email", label: "Email" },
    { k: "address", label: "Address", area: true },
    { k: "hours", label: "Opening hours" },
    { k: "map_embed", label: "Google Maps embed URL", hint: "Google Maps → Share → Embed a map → copy the src=\"…\" link" },
    { k: "instagram", label: "Instagram URL" },
    { k: "facebook", label: "Facebook URL" },
    { k: "youtube", label: "YouTube URL" },
  ],
  SEO: ["home", "about", "packages", "gallery", "contact"].flatMap((p) => [
    { k: `seo_${p}_title`, label: `${p[0].toUpperCase() + p.slice(1)} page — title`, hint: "Ideal: 50–60 characters" },
    { k: `seo_${p}_description`, label: `${p[0].toUpperCase() + p.slice(1)} page — meta description`, area: true, hint: "Ideal: 140–160 characters" },
  ]),
};

export default function ContentAdmin() {
  const [tab, setTab] = useState<Tab>("Homepage");
  return (
    <>
      <PageHeader title="Content Management" sub="Edit website text, images, gallery, reviews, FAQs and SEO — changes go live instantly." />
      <div className="mb-6 flex flex-wrap gap-1 rounded-2xl bg-white p-1.5 ring-1 ring-black/5">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`relative rounded-xl px-4 py-2 text-sm font-semibold ${tab === t ? "text-white" : "text-ink hover:bg-black/5"}`}>
            {tab === t && <motion.span layoutId="content-tab" className="absolute inset-0 rounded-xl bg-ink" />}
            <span className="relative">{t}</span>
          </button>
        ))}
      </div>
      {GROUPS[tab] ? <SettingsForm key={tab} fields={GROUPS[tab]!} /> : tab === "Gallery" ? <GalleryAdmin /> : tab === "Testimonials" ? <TestimonialsAdmin /> : <FaqAdmin />}
    </>
  );
}

function SettingsForm({ fields }: { fields: FieldDef[] }) {
  const toast = useToast();
  const { data, loading, setData } = useLoad(() => api<{ settings: Settings }>("settings").then((r) => r.settings));
  const [busy, setBusy] = useState(false);
  if (loading || !data) return <Spinner />;
  const save = async () => {
    setBusy(true);
    try {
      await api("settings.save", { body: { settings: Object.fromEntries(fields.map((f) => [f.k, data[f.k] ?? ""])) } });
      toast("Saved — live on the website");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "err");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <div className="grid gap-5 md:grid-cols-2">
        {fields.map((f) => (
          <Field key={f.k} label={f.label} hint={f.hint ? `${f.hint}${f.k.startsWith("seo_") ? ` · now ${(data[f.k] ?? "").length}` : ""}` : undefined} className={f.area || f.image ? "md:col-span-2" : ""}>
            {f.image ? (
              <ImageInput value={data[f.k] ?? ""} onChange={(v) => setData({ ...data, [f.k]: v })} />
            ) : f.area ? (
              <textarea className="field" rows={3} value={data[f.k] ?? ""} onChange={(e) => setData({ ...data, [f.k]: e.target.value })} />
            ) : (
              <input className="field" value={data[f.k] ?? ""} onChange={(e) => setData({ ...data, [f.k]: e.target.value })} />
            )}
          </Field>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <Btn variant="gold" loading={busy} onClick={save}>
          Save changes
        </Btn>
      </div>
    </Card>
  );
}

/* Generic collection editor for gallery / testimonials / faqs */
function useCollection<T extends { id: number }>(t: string) {
  const toast = useToast();
  const res = useLoad(() => api<{ items: T[] }>("collection", { query: { t } }).then((r) => r.items), [t]);
  const save = async (item: Partial<T>) => {
    try {
      await api("collection.save", { query: { t }, body: item });
      toast("Saved");
      res.reload();
      return true;
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "err");
      return false;
    }
  };
  const remove = async (id: number) => {
    if (!confirm("Delete this item?")) return;
    await api("collection.delete", { query: { t }, body: { id } });
    res.reload();
  };
  return { ...res, save, remove };
}

function GalleryAdmin() {
  const c = useCollection<GalleryItem>("gallery");
  const [edit, setEdit] = useState<Partial<GalleryItem> | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Btn variant="gold" onClick={() => setEdit({ image: "", caption: "", category: "", sort_order: (c.data?.length ?? 0) + 1 })}>
          <Plus className="h-4 w-4" /> Add photo
        </Btn>
      </div>
      {c.loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
          {c.data?.map((g) => (
            <div key={g.id} className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
              <img src={asset(g.image)} alt={g.caption} className="aspect-square w-full object-cover" />
              <div className="p-3">
                <p className="truncate text-sm font-medium">{g.caption}</p>
                <p className="text-xs text-stone">{g.category}</p>
              </div>
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button onClick={() => setEdit(g)} className="rounded-lg bg-white p-1.5 shadow" aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => c.remove(g.id)} className="rounded-lg bg-white p-1.5 text-red-600 shadow" aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit photo" : "Add photo"}>
        {edit && (
          <div className="space-y-4">
            <ImageInput value={edit.image ?? ""} onChange={(v) => setEdit({ ...edit, image: v })} />
            <Field label="Caption (also used as image alt text)">
              <input className="field" value={edit.caption} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} />
            </Field>
            <Field label="Category" hint="e.g. Srinagar, Gulmarg, Ladakh">
              <input className="field" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })} />
            </Field>
            <Field label="Order">
              <input className="field" type="number" value={edit.sort_order ?? 0} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })} />
            </Field>
            <Btn variant="gold" onClick={async () => (await c.save(edit)) && setEdit(null)}>
              Save
            </Btn>
          </div>
        )}
      </Drawer>
    </>
  );
}

function TestimonialsAdmin() {
  const c = useCollection<Testimonial>("testimonials");
  const [edit, setEdit] = useState<Partial<Testimonial> | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Btn variant="gold" onClick={() => setEdit({ name: "", location: "", trip: "", text: "", rating: 5, image: "", is_published: 1, sort_order: 0 })}>
          <Plus className="h-4 w-4" /> Add testimonial
        </Btn>
      </div>
      {c.loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {c.data?.map((t) => (
            <Card key={t.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">
                    {t.name} <span className="text-xs font-normal text-stone">· {t.location}</span>
                  </p>
                  <p className="text-xs text-stone">{t.trip}</p>
                </div>
                <div className="flex shrink-0">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                  ))}
                </div>
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-stone">{t.text}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className={`text-xs font-semibold ${t.is_published ? "text-emerald" : "text-stone"}`}>{t.is_published ? "Published" : "Hidden"}</span>
                <div className="flex gap-2">
                  <Btn variant="ghost" className="!px-3 !py-1.5 text-xs" onClick={() => setEdit(t)}>
                    Edit
                  </Btn>
                  <Btn variant="danger" className="!px-3 !py-1.5 text-xs" onClick={() => c.remove(t.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Btn>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit testimonial" : "New testimonial"}>
        {edit && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Name">
                <input className="field" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              </Field>
              <Field label="City">
                <input className="field" value={edit.location} onChange={(e) => setEdit({ ...edit, location: e.target.value })} />
              </Field>
              <Field label="Trip / package">
                <input className="field" value={edit.trip} onChange={(e) => setEdit({ ...edit, trip: e.target.value })} />
              </Field>
              <Field label="Rating">
                <select className="field" value={edit.rating} onChange={(e) => setEdit({ ...edit, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Review">
              <textarea className="field" rows={5} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} />
            </Field>
            <Field label="Photo (optional)">
              <ImageInput value={edit.image ?? ""} onChange={(v) => setEdit({ ...edit, image: v })} />
            </Field>
            <div className="flex items-center justify-between">
              <Toggle checked={!!edit.is_published} onChange={(v) => setEdit({ ...edit, is_published: v ? 1 : 0 })} label="Show on website" />
              <Btn variant="gold" onClick={async () => (await c.save(edit)) && setEdit(null)}>
                Save
              </Btn>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

function FaqAdmin() {
  const c = useCollection<Faq>("faqs");
  const [edit, setEdit] = useState<Partial<Faq> | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Btn variant="gold" onClick={() => setEdit({ question: "", answer: "", is_published: 1, sort_order: (c.data?.length ?? 0) + 1 })}>
          <Plus className="h-4 w-4" /> Add FAQ
        </Btn>
      </div>
      {c.loading ? (
        <Spinner />
      ) : (
        <div className="space-y-3">
          {c.data?.map((f) => (
            <Card key={f.id} className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-ink">
                  {f.question} {!f.is_published && <span className="text-xs font-normal text-stone">(hidden)</span>}
                </p>
                <p className="mt-1 text-sm text-stone">{f.answer}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Btn variant="ghost" className="!px-3 !py-1.5 text-xs" onClick={() => setEdit(f)}>
                  Edit
                </Btn>
                <Btn variant="danger" className="!px-3 !py-1.5 text-xs" onClick={() => c.remove(f.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Btn>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit FAQ" : "New FAQ"}>
        {edit && (
          <div className="space-y-4">
            <Field label="Question">
              <input className="field" value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} />
            </Field>
            <Field label="Answer">
              <textarea className="field" rows={5} value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} />
            </Field>
            <Field label="Order">
              <input className="field" type="number" value={edit.sort_order ?? 0} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })} />
            </Field>
            <div className="flex items-center justify-between">
              <Toggle checked={!!edit.is_published} onChange={(v) => setEdit({ ...edit, is_published: v ? 1 : 0 })} label="Show on website" />
              <Btn variant="gold" onClick={async () => (await c.save(edit)) && setEdit(null)}>
                Save
              </Btn>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
