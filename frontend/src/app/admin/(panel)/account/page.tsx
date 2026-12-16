"use client";

import { useState } from "react";
import { Btn, Card, Field, PageHeader, useToast } from "@/components/admin/ui";
import { api } from "@/lib/api";

export default function AccountPage() {
  const toast = useToast();
  const [f, setF] = useState({ current: "", new: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.new !== f.confirm) return toast("New passwords don't match", "err");
    setBusy(true);
    try {
      await api("password", { body: { current: f.current, new: f.new } });
      toast("Password updated");
      setF({ current: "", new: "", confirm: "" });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed", "err");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeader title="Account" sub="Keep your dashboard secure." />
      <Card className="max-w-lg">
        <form onSubmit={save} className="space-y-4">
          <Field label="Current password">
            <input className="field" type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} required />
          </Field>
          <Field label="New password" hint="At least 8 characters">
            <input className="field" type="password" autoComplete="new-password" minLength={8} value={f.new} onChange={(e) => setF({ ...f, new: e.target.value })} required />
          </Field>
          <Field label="Confirm new password">
            <input className="field" type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} required />
          </Field>
          <Btn variant="gold" loading={busy}>
            Update password
          </Btn>
        </form>
      </Card>
    </>
  );
}
