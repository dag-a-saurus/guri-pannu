"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, UserRound } from "lucide-react";
import { api, ApiError } from "@/lib/client-api";
import { Field, inputCls } from "./Field";

export function ProfileForm({ name: initialName, email: initialEmail }: { name: string; email: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [pw, setPw] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const changed = name.trim() !== initialName || email.trim().toLowerCase() !== initialEmail;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrors({});
    try {
      await api("/api/admin/account/profile", "PUT", { name, email, currentPassword: pw });
      toast.success("Login details updated. Use the new email next time you sign in.");
      setPw("");
      router.refresh();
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
        <h2 className="text-base font-semibold">Your login details</h2>
        <p className="mt-1 text-sm text-slate-500">The email you sign in with (use your Gmail) and the name shown in the admin panel.</p>
      </div>
      <Field label="Your name" htmlFor="profileName" error={errors.name} required>
        <input id="profileName" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls(errors.name)} />
      </Field>
      <Field label="Login email" htmlFor="profileEmail" error={errors.email} required hint="Password reset links are sent to this address.">
        <input id="profileEmail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls(errors.email)} />
      </Field>
      <Field label="Current password" htmlFor="profilePassword" error={errors.currentPassword} required hint="Needed to confirm the change.">
        <input id="profilePassword" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={inputCls(errors.currentPassword)} />
      </Field>
      <button disabled={busy || !changed || !pw} className="btn-primary w-full">{busy ? <Loader2 className="size-4 animate-spin" /> : <UserRound className="size-4" />} Save login details</button>
    </form>
  );
}
