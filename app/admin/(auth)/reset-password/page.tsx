"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/client-api";
import { Field, inputCls } from "@/components/admin/Field";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [fe, setFe] = useState<Record<string, string>>({});
  const [error, setError] = useState(token ? "" : "This reset link is incomplete. Please request a new one.");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFe({}); setError("");
    if (password !== confirm) return setFe({ confirm: "Passwords do not match" });
    setBusy(true);
    try {
      await api("/api/auth/reset-password", "POST", { token, password });
      setDone(true);
    } catch (err) {
      setError((err as ApiError).fieldErrors?.password ? "" : (err as ApiError).message);
      setFe((err as ApiError).fieldErrors ?? {});
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-6" /></div>
        <h1 className="text-xl font-bold">Password updated</h1>
        <p className="mt-2 text-sm text-slate-600">You can now log in with your new password.</p>
        <Link href="/admin/login" className="btn-primary mt-6 w-full">Go to login</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Set a new password</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">Use at least 8 characters with letters and numbers.</p>
      <form onSubmit={submit} noValidate className="space-y-5">
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error} <Link href="/admin/forgot-password" className="font-semibold underline">Request a new link</Link></div>}
        <Field label="New password" htmlFor="password" error={fe.password} required>
          <input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls(fe.password)} />
        </Field>
        <Field label="Confirm new password" htmlFor="confirm" error={fe.confirm} required>
          <input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls(fe.confirm)} />
        </Field>
        <button disabled={busy || !token} className="btn-primary w-full py-3">{busy && <Loader2 className="size-4 animate-spin" />} Update password</button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return <Suspense><ResetForm /></Suspense>;
}
