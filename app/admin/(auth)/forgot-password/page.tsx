"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { api, ApiError } from "@/lib/client-api";
import { Field, inputCls } from "@/components/admin/Field";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await api<{ message: string }>("/api/auth/forgot-password", "POST", { email });
      setDone(r.message);
    } catch (err) {
      setError((err as ApiError).fieldErrors?.email || (err as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><MailCheck className="size-6" /></div>
        <h1 className="text-xl font-bold">Check your email</h1>
        <p className="mt-2 text-sm text-slate-600">{done}</p>
        <Link href="/admin/login" className="btn-secondary mt-6 w-full">Back to login</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Forgot password</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">Enter your admin email address and we will send you a link to reset your password.</p>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Email address" htmlFor="email" error={error} required>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls(error)} />
        </Field>
        <button disabled={busy} className="btn-primary w-full py-3">{busy && <Loader2 className="size-4 animate-spin" />} Send reset link</button>
        <p className="text-center text-sm"><Link href="/admin/login" className="font-medium text-brand-700 hover:underline">Back to login</Link></p>
      </form>
    </>
  );
}
