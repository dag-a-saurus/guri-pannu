import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/db";
import { fail, handle, ok } from "@/lib/api";
import { forgotSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mailer";
import { getSettings } from "@/lib/settings";

const GENERIC = "If an admin account exists for that email, a password reset link has been sent. The link is valid for 1 hour.";

export const POST = handle(async (req: Request) => {
  const { email } = forgotSchema.parse(await req.json().catch(() => ({})));
  if (!rateLimit(`forgot:${clientIp(req)}`, 5, 15 * 60_000)) {
    return fail(429, "Too many requests. Please wait a few minutes and try again.");
  }
  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (user) {
    const token = randomBytes(32).toString("base64url");
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: createHash("sha256").update(token).digest("hex"),
        expiresAt: new Date(Date.now() + 60 * 60_000),
      },
    });
    const base = process.env.SITE_URL || new URL(req.url).origin;
    const link = `${base.replace(/\/$/, "")}/admin/reset-password?token=${token}`;
    const { businessName } = await getSettings();
    await sendMail(
      user.email,
      `${businessName} – Reset your admin password`,
      `Hello ${user.name},\n\nUse this link to set a new admin password (valid for 1 hour):\n${link}\n\nIf you did not request this, you can ignore this email.`,
      `<p>Hello ${user.name},</p><p>Use the button below to set a new admin password. The link is valid for 1 hour.</p><p><a href="${link}" style="background:#0f6b4f;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`
    ).catch((e) => console.error("[mail] failed", e));
  }
  return ok({ ok: true, message: GENERIC });
});
