import { prisma } from "@/lib/db";
import { HttpError, createSession, requireAdminApi, verifyPassword } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { updateProfileSchema } from "@/lib/validation";

/** Lets the admin change their own name and login email (confirmed with the current password). */
export const PUT = handle(async (req: Request) => {
  const admin = await requireAdminApi(req);
  const { name, email, currentPassword } = updateProfileSchema.parse(await req.json().catch(() => ({})));
  const user = await prisma.adminUser.findUniqueOrThrow({ where: { id: admin.id } });
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new HttpError(422, "Your current password is incorrect.", { currentPassword: "Incorrect password" });
  }
  const taken = await prisma.adminUser.findFirst({ where: { email, NOT: { id: admin.id } }, select: { id: true } });
  if (taken) throw new HttpError(409, "That email is already used by another admin.", { email: "Already in use" });
  const updated = await prisma.adminUser.update({ where: { id: admin.id }, data: { name, email } });
  await createSession(updated);
  return ok({ name: updated.name, email: updated.email });
});
