import { prisma } from "@/lib/db";
import { keyFromUrl } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const key = keyFromUrl("/uploads/" + (await params).path.join("/"));
  if (!key) return new Response("Not found", { status: 404 });
  const img = await prisma.storedImage.findUnique({ where: { key } });
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(img.data), {
    headers: {
      "Content-Type": img.mimeType,
      "Content-Length": String(img.data.length),
      // Keys are unique per upload, so they can be cached forever (also by the CDN).
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
