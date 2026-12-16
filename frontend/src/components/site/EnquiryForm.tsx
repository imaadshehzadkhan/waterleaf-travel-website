"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { useSite } from "@/lib/site";

/**
 * Renders a form whose fields are managed from the dashboard (Form Management)
 * and submits it as a lead. `variant` controls the look on light/dark backgrounds.
 */
export default function EnquiryForm({
  slug = "contact",
  packageId,
  packageTitle,
  variant = "light",
  compact = false,
  submitLabel = "Send Enquiry",
}: {
  slug?: string;
  packageId?: number;
  packageTitle?: string;
  variant?: "light" | "dark";
  compact?: boolean;
  submitLabel?: string;
}) {
  const { forms } = useSite();
  const form = forms.find((f) => f.slug === slug) ?? forms[0];
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  if (!form) return null;
  const dark = variant === "dark";
  const inputCls = `peer w-full rounded-2xl border px-4 pt-6 pb-2 text-sm outline-none transition placeholder-transparent ${
    dark ? "border-white/15 bg-white/5 text-white focus:border-gold focus:bg-white/10" : "border-black/10 bg-white text-ink focus:border-emerald focus:ring-4 focus:ring-emerald/10"
  }`;
  const labelCls = `pointer-events-none absolute top-2 left-4 text-[11px] font-medium transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] ${
    dark ? "text-white/55 peer-focus:text-gold" : "text-stone peer-focus:text-emerald"
  }`;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    form.fields.forEach((f) => (data[f.name] = String(fd.get(f.name) ?? "")));
    const params = new URLSearchParams(window.location.search);
    setState("sending");
    try {
      const r = await api<{ message: string }>("submit", {
        auth: false,
        body: {
          form: form.slug,
          data,
          package_id: packageId,
          source_page: window.location.pathname + window.location.search,
          utm_source: params.get("utm_source") || "",
          utm_campaign: params.get("utm_campaign") || "",
          website: String(fd.get("website") ?? ""),
        },
      });
      setMsg(r.message || form.confirmation_message);
      setState("done");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong. Please call or WhatsApp us.");
      setState("error");
    }
  };

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9, rotateX: -20 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            className={`flex flex-col items-center gap-4 rounded-3xl p-10 text-center ${dark ? "text-white" : "text-ink"}`}
          >
            <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", delay: 0.15 }}>
              <CheckCircle2 className="h-16 w-16 text-teal" />
            </motion.div>
            <p className="font-display text-2xl">{msg}</p>
            <button onClick={() => setState("idle")} className={`text-sm underline ${dark ? "text-white/60" : "text-stone"}`}>
              Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }} className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
            {packageTitle && (
              <p className={`rounded-2xl px-4 py-3 text-sm sm:col-span-2 ${dark ? "bg-gold/15 text-gold-soft" : "bg-emerald/10 text-emerald"}`}>
                Enquiring about: <b>{packageTitle}</b>
              </p>
            )}
            {form.fields.map((f) => {
              const wide = f.type === "textarea" || compact;
              const id = `${form.slug}-${f.name}`;
              return (
                <div key={f.name} className={`relative ${wide ? "sm:col-span-2" : ""}`}>
                  {f.type === "textarea" ? (
                    <textarea id={id} name={f.name} required={f.required} placeholder={f.label} rows={4} className={inputCls} />
                  ) : f.type === "select" ? (
                    <select id={id} name={f.name} required={f.required} className={inputCls} defaultValue="">
                      <option value="" disabled>
                        Select…
                      </option>
                      {(f.options ?? []).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input id={id} name={f.name} type={f.type} required={f.required} placeholder={f.label} min={f.type === "number" ? 1 : undefined} className={`${inputCls} ${f.type === "date" ? "[color-scheme:light]" : ""}`} />
                  )}
                  <label htmlFor={id} className={`${labelCls} ${f.type === "date" || f.type === "select" ? "!top-2 !text-[11px]" : ""}`}>
                    {f.label}
                    {f.required && " *"}
                  </label>
                </div>
              );
            })}
            {/* honeypot */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            {state === "error" && <p className="text-sm text-red-500 sm:col-span-2">{msg}</p>}
            <button
              type="submit"
              disabled={state === "sending"}
              className="group relative mt-2 flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gold px-6 py-4 font-semibold text-ink transition hover:shadow-[0_15px_40px_-10px_rgba(217,169,78,.8)] disabled:opacity-70 sm:col-span-2"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition duration-700 group-hover:translate-x-full" />
              {state === "sending" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-4 w-4 transition group-hover:translate-x-1 group-hover:-translate-y-1" />}
              {state === "sending" ? "Sending…" : submitLabel}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
