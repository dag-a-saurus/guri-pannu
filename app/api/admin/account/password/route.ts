import { prisma } from "@/lib/db";
import { HttpError, createSession, hashPassword, requireAdminApi, verifyPassword } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { changePasswordSchema } from "@/lib/validation";

export const PUT = handle(async (req: Request) => {
  const admin = await requireAdminApi(req);
  const { currentPassword, newPassword } = changePasswordSchema.parse(await req.json().catch(() => ({})));
  const user = await prisma.adminUser.findUniqueOrThrow({ where: { id: admin.id } });
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new HttpError(422, "Your current password is incorrect.", { currentPassword: "Incorrect password" });
  }
  const updated = await prisma.adminUser.update({
    where: { id: admin.id },
    data: { passwordHash: await hashPassword(newPassword), sessionVersion: { increment: 1 } },
  });
  await createSession(updated); // keep this browser logged in; other sessions are signed out
  return ok({ ok: true });
});
