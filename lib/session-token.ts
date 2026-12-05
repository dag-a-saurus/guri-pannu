// Edge-safe session token helpers (used by middleware and server code).
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "admin_session";
/** Hard cap on a session, regardless of activity. */
export const SESSION_MAX_HOURS = 12;

export function idleMinutes(): number {
  const n = Number(process.env.SESSION_IDLE_MINUTES ?? 30);
  return Number.isFinite(n) && n >= 5 ? n : 30;
}

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters long");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  sub: string; // admin user id
  ver: number; // session version (bumped on password change)
  iat0: number; // original login time (seconds)
};

export async function signSession(p: SessionPayload): Promise<string> {
  return new SignJWT({ ver: p.ver, iat0: p.iat0 })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${idleMinutes()}m`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    const iat0 = Number(payload.iat0);
    if (!payload.sub || !Number.isFinite(iat0)) return null;
    if (Date.now() / 1000 - iat0 > SESSION_MAX_HOURS * 3600) return null;
    return { sub: payload.sub, ver: Number(payload.ver ?? 0), iat0 };
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && (process.env.SITE_URL ?? "").startsWith("https"),
    sameSite: "lax" as const,
    path: "/",
    maxAge: idleMinutes() * 60,
  };
}
