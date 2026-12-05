"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

export function ConfirmDialog({
  open, title, message, confirmLabel = "Yes, Delete", busy, onConfirm, onCancel,
}: {
  open: boolean; title: string; message: React.ReactNode; confirmLabel?: string; busy?: boolean;
  onConfirm: () => void; onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus(); // default focus on Cancel to prevent accidental deletion
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" onClick={() => !busy && onCancel()} />
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600"><AlertTriangle className="size-5" /></div>
          <div>
            <h2 id="confirm-title" className="text-lg font-semibold">{title}</h2>
            <div className="mt-1.5 text-sm text-slate-600">{message}</div>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={cancelRef} onClick={onCancel} disabled={busy} className="btn-secondary">Cancel</button>
          <button onClick={onConfirm} disabled={busy} className="btn-danger">{busy && <Loader2 className="size-4 animate-spin" />} {confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
