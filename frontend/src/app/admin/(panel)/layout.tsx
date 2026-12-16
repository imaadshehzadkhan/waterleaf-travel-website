"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BellRing, ClipboardList, ExternalLink, FileText, Gauge, KeyRound, LogOut, Map, Menu, Users, X, Inbox } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ToastProvider } from "@/components/admin/ui";
import Logo from "@/components/site/Logo";
import { api, getToken, setToken } from "@/lib/api";

const NAV = [
  { href: "/admin/", label: "Dashboard", Icon: Gauge },
  { href: "/admin/packages/", label: "Packages", Icon: Map },
  { href: "/admin/leads/", label: "Leads & Enquiries", Icon: Inbox },
  { href: "/admin/contacts/", label: "Contacts", Icon: Users },
  { href: "/admin/followups/", label: "Follow-ups", Icon: BellRing },
  { href: "/admin/forms/", label: "Forms", Icon: ClipboardList },
  { href: "/admin/content/", label: "Content & SEO", Icon: FileText },
  { href: "/admin/account/", label: "Account", Icon: KeyRound },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login/");
      return;
    }
    api<{ admin: { name: string } }>("me")
      .then((r) => {
        setName(r.admin.name);
        setReady(true);
      })
      .catch(() => {
        setToken("");
        router.replace("/admin/login/");
      });
  }, [router]);

  useEffect(() => setOpen(false), [pathname]);

  const logout = async () => {
    await api("logout").catch(() => {});
    setToken("");
    router.replace("/admin/login/");
  };

  const active = (href: string) => (href === "/admin/" ? pathname === "/admin" || pathname === "/admin/" : pathname.startsWith(href.replace(/\/$/, "")));

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }} className="h-10 w-10 rounded-full border-2 border-gold border-t-transparent" />
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-ink px-4 py-6 text-white">
      <Link href="/admin/" className="px-2">
        <Logo />
      </Link>
      <nav className="mt-10 flex-1 space-y-1">
        {NAV.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active(href) ? "text-ink" : "text-white/65 hover:bg-white/5 hover:text-white"}`}>
            {active(href) && <motion.span layoutId="adm-nav" className="absolute inset-0 rounded-xl bg-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <Icon className="relative h-4 w-4" />
            <span className="relative font-medium">{label}</span>
          </Link>
        ))}
      </nav>
      <a href="/" target="_blank" className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white">
        <ExternalLink className="h-4 w-4" /> View website
      </a>
      <div className="rounded-xl bg-white/5 p-3">
        <p className="text-xs text-white/50">Signed in as</p>
        <p className="truncate text-sm font-semibold">{name}</p>
        <button onClick={logout} className="mt-2 flex items-center gap-2 text-xs text-white/60 hover:text-gold">
          <LogOut className="h-3.5 w-3.5" /> Log out
        </button>
      </div>
      <p className="mt-4 px-2 text-[10px] text-white/30">Dashboard by ADTS Technologies</p>
    </div>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>
        <AnimatePresence>
          {open && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
              <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 lg:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
                <button onClick={() => setOpen(false)} className="absolute top-5 right-4 z-10 text-white" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
                {sidebar}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
        <div className="flex-1 lg:pl-64">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black/5 bg-[#f3f6fb]/80 px-4 py-3 backdrop-blur lg:hidden">
            <button onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-6 w-6" />
            </button>
            <span className="font-display text-lg">WaterLeaf Dashboard</span>
            <span className="w-6" />
          </header>
          <motion.main key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mx-auto max-w-7xl px-4 py-8 md:px-8">
            {children}
          </motion.main>
        </div>
      </div>
    </ToastProvider>
  );
}
