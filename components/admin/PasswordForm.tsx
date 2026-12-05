"use client";

import { useState } from "react";
import { toast } from "sonner";
import { KeyRound, Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/client-api";
import { Field, inputCls } from "./Field";

export function PasswordForm({ email }: { email: string }) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (next !== confirm) return setErrors({ confirm: "Passwords do not match" });
    setBusy(true); setErrors({});
    try {
      await api("/api/admin/account/password", "PUT", { currentPassword: cur, newPassword: next });
      toast.success("Password changed. Other devices have been logged out.");
      setCur(""); setNext(""); setConfirm("");
    } catch (err) {
      setErrors((err as ApiError).fieldErrors ?? {});
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card h-fit space-y-5 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold">Change password</h2>
        <p className="mt-1 text-sm text-slate-500">Logged in as {email}</p>
      </div>
      <Field label="Current password" htmlFor="currentPassword" error={errors.currentPassword} required>
        <input id="currentPassword" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} className={inputCls(errors.currentPassword)} />
      </Field>
      <Field label="New password" htmlFor="newPassword" error={errors.newPassword} required hint="At least 8 characters, with letters and numbers.">
        <input id="newPassword" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={inputCls(errors.newPassword)} />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm" error={errors.confirm} required>
        <input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls(errors.confirm)} />
      </Field>
      <button disabled={busy || !cur || !next} className="btn-primary w-full">{busy ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />} Update password</button>
    </form>
  );
}
