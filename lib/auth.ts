import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from "./session-token";

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(user: { id: string; sessionVersion: number }) {
  const token = await signSession({ sub: user.id, ver: user.sessionVersion, iat0: Math.floor(Date.now() / 1000) });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function destroySession() {
  (await cookies()).set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
}

/** Returns the logged-in admin (validated against the database) or null. */
export async function getCurrentAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) return null;
  const user = await prisma.adminUser.findUnique({
    where: { id: session.sub },
    select: { id: true, name: true, email: true, role: true, sessionVersion: true },
  });
  if (!user || user.sessionVersion !== session.ver) return null;
  return user;
}

/** For admin pages: redirect to login when not authenticated. */
export async function requireAdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export class HttpError extends Error {
  constructor(public status: number, message: string, public fieldErrors?: Record<string, string>) {
    super(message);
  }
}

/** For admin API routes: throws 401/403 unless an authenticated admin made a same-origin request. */
export async function requireAdminApi(req: Request) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    const h = await headers();
    const origin = h.get("origin");
    const host = h.get("x-forwarded-host") ?? h.get("host");
    if (origin && host && new URL(origin).host !== host) {
      throw new HttpError(403, "Cross-site request blocked");
    }
  }
  const admin = await getCurrentAdmin();
  if (!admin) throw new HttpError(401, "Your session has expired. Please log in again.");
  return admin;
}
