"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { api, ApiError } from "@/lib/client-api";
import { Field, inputCls } from "@/components/admin/Field";

export function LoginForm({ next, expired }: { next: string; expired: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(expired ? "You were logged out due to inactivity. Please log in again." : "");
  const [fe, setFe] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setFe({});
    try {
      await api("/api/auth/login", "POST", { email, password });
      window.location.href = next.startsWith("/admin") ? next : "/admin";
    } catch (err) {
      const ae = err as ApiError;
      setError(ae.message);
      setFe(ae.fieldErrors ?? {});
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <Field label="Email address" htmlFor="email" error={fe.email} required>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls(fe.email)} placeholder="you@example.com" />
      </Field>
      <Field label="Password" htmlFor="password" error={fe.password} required>
        <div className="relative">
          <input id="password" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls(fe.password) + " pr-11"} />
          <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 px-3 text-slate-400 hover:text-slate-600" aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
      </Field>
      <div className="flex justify-end">
        <Link href="/admin/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">Forgot password?</Link>
      </div>
      <button type="submit" disabled={busy} className="btn-primary w-full py-3">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />} {busy ? "Logging in…" : "Login"}
      </button>
    </form>
  );
}
