"use client";

import { motion } from "framer-motion";
import { Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "@/components/site/Logo";
import { api, getToken, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (getToken()) router.replace("/admin/");
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const r = await api<{ token: string; admin: { name: string } }>("login", { body: { email, password }, auth: false });
      setToken(r.token);
      localStorage.setItem("wl_admin_name", r.admin.name);
      router.replace("/admin/");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-4">
      <video src="/videos/hero-valley.mp4" autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/80 to-forest/80" />
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 40, rotateX: -20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1000 }}
        className="glass-dark relative w-full max-w-md rounded-3xl p-8 md:p-10"
      >
        <Logo />
        <h1 className="mt-8 font-display text-3xl text-white">Dashboard login</h1>
        <p className="mt-1 text-sm text-white/60">Manage packages, leads, contacts and content.</p>
        <div className="mt-8 space-y-4">
          <input type="email" required autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-white outline-none placeholder:text-white/40 focus:border-gold" />
          <input type="password" required autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-white outline-none placeholder:text-white/40 focus:border-gold" />
        </div>
        {err && <p className="mt-4 text-sm text-red-300">{err}</p>}
        <button disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3.5 font-semibold text-ink transition hover:bg-gold-soft disabled:opacity-70">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />} Sign in
        </button>
        <p className="mt-8 text-center text-xs text-white/40">Website by ADTS Technologies</p>
      </motion.form>
    </div>
  );
}
