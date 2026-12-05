import { createHash } from "crypto";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { fail, handle, ok } from "@/lib/api";
import { resetSchema } from "@/lib/validation";

export const POST = handle(async (req: Request) => {
  const { token, password } = resetSchema.parse(await req.json().catch(() => ({})));
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return fail(400, "This reset link is invalid or has expired. Please request a new one.");
  }
  await prisma.$transaction([
    prisma.adminUser.update({
      where: { id: record.userId },
      // bump sessionVersion so any existing sessions are logged out
      data: { passwordHash: await hashPassword(password), sessionVersion: { increment: 1 } },
    }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
  return ok({ ok: true });
});
