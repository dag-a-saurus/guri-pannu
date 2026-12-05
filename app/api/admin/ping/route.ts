import { requireAdminApi } from "@/lib/auth";
import { handle, ok } from "@/lib/api";

// Keep-alive for the admin idle timer; middleware extends the session on every /api/admin request.
export const POST = handle(async (req: Request) => {
  await requireAdminApi(req);
  return ok();
});
