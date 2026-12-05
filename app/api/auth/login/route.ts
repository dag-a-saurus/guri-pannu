import { prisma } from "@/lib/db";
import { createSession, hashPassword, verifyPassword } from "@/lib/auth";
import { fail, handle, ok } from "@/lib/api";
import { loginSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Used to keep response timing similar when the email does not exist.
let dummyHash: Promise<string> | null = null;

export const POST = handle(async (req: Request) => {
  const body = loginSchema.parse(await req.json().catch(() => ({})));
  const ip = clientIp(req);
  if (!rateLimit(`login:${ip}`, 20, 15 * 60_000) || !rateLimit(`login:${body.email}`, 8, 15 * 60_000)) {
    return fail(429, "Too many login attempts. Please wait 15 minutes and try again.");
  }
  const user = await prisma.adminUser.findUnique({ where: { email: body.email } });
  if (!user) {
    dummyHash ??= hashPassword("not-a-real-password");
    await verifyPassword(body.password, await dummyHash);
    return fail(401, "Incorrect email or password.");
  }
  if (!(await verifyPassword(body.password, user.passwordHash))) return fail(401, "Incorrect email or password.");
  await createSession(user);
  return ok({ ok: true, name: user.name });
});
