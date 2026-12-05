import { z } from "zod";
import { canReadMedia } from "@/domain/media/access";
import { getMediaById } from "@/features/media/queries";
import { getSession } from "@/lib/session";
import { getStorage } from "@/lib/storage";

const idSchema = z.uuid();

function notFound(): Response {
  return new Response(null, {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = idSchema.safeParse(id);

  if (!parsed.success) {
    return notFound();
  }

  const item = await getMediaById(parsed.data);
  if (!item) {
    return notFound();
  }

  const session = await getSession();
  const allowed = canReadMedia({
    status: item.status,
    ownerId: item.ownerId,
    viewerId: session?.user.id,
    viewerRole: session?.user.role,
  });

  if (!allowed) {
    return notFound();
  }

  const object = await getStorage().get(item.storageKey);
  if (!object) {
    return notFound();
  }

  const isPublished = item.status === "published";

  return new Response(object as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": item.contentType,
      "Content-Length": String(object.byteLength),
      "Content-Disposition": "inline",
      "Cache-Control": isPublished ? "public, max-age=31536000, immutable" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cross-Origin-Resource-Policy": "same-origin",
      Vary: "Cookie",
    },
  });
}
