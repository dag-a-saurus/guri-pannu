"use client";

export class ApiError extends Error {
  constructor(message: string, public status: number, public fieldErrors: Record<string, string> = {}) {
    super(message);
  }
}

/** fetch wrapper for admin forms: JSON or FormData body, consistent errors, redirect on expired session. */
export async function api<T = { ok: true }>(url: string, method: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
      headers: body instanceof FormData || body === undefined ? undefined : { "Content-Type": "application/json" },
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError("Could not reach the server. Please check your internet connection and try again.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && url.startsWith("/api/admin")) {
    window.location.href = `/admin/login?expired=1&next=${encodeURIComponent(window.location.pathname)}`;
    throw new ApiError(data.error || "Session expired", 401);
  }
  if (!res.ok) {
    const msg = res.status === 413 ? "The images are too large to upload together. Please upload fewer or smaller images." : data.error || "Something went wrong. Please try again.";
    throw new ApiError(msg, res.status, data.fieldErrors || {});
  }
  return data as T;
}
