"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { asset, uploadImage } from "@/lib/api";
import type { Stage } from "@/lib/types";

/* ───────── Toasts ───────── */
type Toast = { id: number; text: string; kind: "ok" | "err" };
const ToastCtx = createContext<(text: string, kind?: "ok" | "err") => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setItems((v) => [...v, { id, text, kind }]);
    setTimeout(() => setItems((v) => v.filter((t) => t.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed right-5 bottom-5 z-[200] flex flex-col gap-2">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${t.kind === "ok" ? "bg-emerald" : "bg-red-600"}`}
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ───────── Layout bits ───────── */
export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="font-display text-3xl text-ink md:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-stone">{sub}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,.06),0_10px_30px_-15px_rgba(0,0,0,.12)] ring-1 ring-black/5 ${className}`}>{children}</div>;
}

export function Btn({
  children,
  variant = "primary",
  className = "",
  loading,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "gold"; loading?: boolean }) {
  const v = {
    primary: "bg-ink text-white hover:bg-emerald",
    gold: "bg-gold text-ink hover:bg-gold-soft",
    ghost: "bg-white text-ink ring-1 ring-black/10 hover:bg-black/5",
    danger: "bg-red-50 text-red-600 ring-1 ring-red-200 hover:bg-red-100",
  }[variant];
  return (
    <button {...rest} disabled={rest.disabled || loading} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${v} ${className}`}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Field({ label, children, hint, className = "" }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold tracking-wide text-stone uppercase">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone/80">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="inline-flex items-center gap-2 text-sm">
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-emerald" : "bg-black/15"}`}>
        <motion.span layout className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow" style={{ left: checked ? 22 : 2 }} />
      </span>
      {label}
    </button>
  );
}

/* ───────── Drawer / modal ───────── */
export function Drawer({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[100] bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className={`fixed top-0 right-0 bottom-0 z-[101] flex w-full flex-col bg-cream shadow-2xl ${wide ? "max-w-3xl" : "max-w-xl"}`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <h2 className="font-display text-2xl text-ink">{title}</h2>
              <button onClick={onClose} className="rounded-full p-2 hover:bg-black/5" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6" data-lenis-prevent>
              {children}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ───────── Inputs ───────── */
export function ImageInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      onChange(await uploadImage(f));
      toast("Image uploaded");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Upload failed", "err");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-sand ring-1 ring-black/10">
        {value ? <img src={asset(value)} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="absolute inset-0 m-auto h-6 w-6 text-stone" />}
        {busy && <Loader2 className="absolute inset-0 m-auto h-6 w-6 animate-spin text-white" />}
      </div>
      <div className="flex-1 space-y-2">
        <input className="field" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/... or upload" />
        <Btn type="button" variant="ghost" onClick={() => ref.current?.click()} className="!py-1.5 text-xs">
          <ImagePlus className="h-4 w-4" /> Upload image
        </Btn>
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
    </div>
  );
}

export function ListEditor({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <div className="space-y-2">
      {value.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input className="field" value={v} placeholder={placeholder} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
          <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="rounded-lg px-2 text-stone hover:text-red-600" aria-label="Remove">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, ""])} className="flex items-center gap-1 text-sm font-semibold text-emerald">
        <Plus className="h-4 w-4" /> Add
      </button>
    </div>
  );
}

/* ───────── Badges ───────── */
export const STAGES: { key: Stage; label: string; cls: string; bar: string }[] = [
  { key: "new", label: "New", cls: "bg-sky-100 text-sky-700", bar: "bg-sky-400" },
  { key: "contacted", label: "Contacted", cls: "bg-violet-100 text-violet-700", bar: "bg-violet-400" },
  { key: "qualified", label: "Qualified", cls: "bg-amber-100 text-amber-700", bar: "bg-amber-400" },
  { key: "proposal", label: "Proposal sent", cls: "bg-orange-100 text-orange-700", bar: "bg-orange-400" },
  { key: "converted", label: "Converted", cls: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-500" },
  { key: "lost", label: "Lost", cls: "bg-zinc-200 text-zinc-600", bar: "bg-zinc-400" },
];
export function StageBadge({ stage }: { stage: Stage }) {
  const s = STAGES.find((x) => x.key === stage) ?? STAGES[0];
  return <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${s.cls}`}>{s.label}</span>;
}

export function Empty({ text }: { text: string }) {
  return <p className="py-14 text-center text-sm text-stone">{text}</p>;
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <Loader2 className="h-7 w-7 animate-spin text-emerald" />
    </div>
  );
}

export function fmtDate(s?: string | null, withTime = true) {
  if (!s) return "—";
  const d = new Date(s.replace(" ", "T"));
  if (isNaN(d.getTime())) return s;
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
}

/** Simple data loader hook with reload. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  const reload = useCallback(() => {
    setLoading(true);
    fnRef
      .current()
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reload, deps);
  return { data, loading, error, reload, setData };
}
