import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { HttpError } from "./auth";

export function ok(data: unknown = { ok: true }, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(status: number, error: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json({ error, fieldErrors }, { status });
}

export function zodFieldErrors(e: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of e.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Wraps a route handler with consistent error handling. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.status, e.message, e.fieldErrors);
      if (e instanceof ZodError) return fail(422, "Please correct the highlighted fields.", zodFieldErrors(e));
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === "P2025") return fail(404, "The record no longer exists.");
        if (e.code === "P2002") return fail(409, "A record with this name already exists.");
      }
      console.error(e);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}
