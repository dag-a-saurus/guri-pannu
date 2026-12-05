"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { logout } from "./Sidebar";

/**
 * Logs the admin out after `minutes` of inactivity (no mouse, keyboard, touch or scroll).
 * While the admin is active, the server session is kept alive with a periodic ping.
 * A warning is shown 60 seconds before logout.
 */
export function IdleLogout({ minutes }: { minutes: number }) {
  const lastActive = useRef(Date.now());
  const lastPing = useRef(Date.now());
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    const limit = minutes * 60_000;
    const onActivity = () => {
      lastActive.current = Date.now();
    };
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));

    const timer = window.setInterval(() => {
      const now = Date.now();
      const idle = now - lastActive.current;
      if (idle >= limit) {
        window.clearInterval(timer);
        logout("idle");
        return;
      }
      const left = Math.ceil((limit - idle) / 1000);
      setSecondsLeft(left <= 60 ? left : null);
      // Active recently and last ping older than 2 minutes -> extend the server session.
      if (idle < 60_000 && now - lastPing.current > 2 * 60_000) {
        lastPing.current = now;
        fetch("/api/admin/ping", { method: "POST" }).then((r) => {
          if (r.status === 401) window.location.href = "/admin/login?expired=1";
        }).catch(() => undefined);
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, onActivity));
    };
  }, [minutes]);

  if (secondsLeft === null) return null;
  return (
    <div role="alertdialog" aria-live="assertive" className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-xl sm:inset-x-auto sm:right-6">
      <div className="flex items-start gap-3">
        <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <div className="flex-1">
          <p className="font-semibold text-amber-900">You will be logged out in {secondsLeft}s</p>
          <p className="mt-0.5 text-sm text-amber-800">You have been inactive for a while. Move the mouse or tap to stay logged in.</p>
        </div>
      </div>
    </div>
  );
}
