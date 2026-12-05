import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { media } from "@/db/schema";
import type { MediaStatus } from "@/domain/media/access";

export type MediaRecord = {
  id: string;
  ownerId: string | null;
  storageKey: string;
  contentType: string;
  byteSize: number;
  alt: string;
  status: MediaStatus;
};

export async function getMediaById(id: string): Promise<MediaRecord | null> {
  const rows = await db
    .select({
      id: media.id,
      ownerId: media.ownerId,
      storageKey: media.storageKey,
      contentType: media.contentType,
      byteSize: media.byteSize,
      alt: media.alt,
      status: media.status,
    })
    .from(media)
    .where(eq(media.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    ...row,
    status: row.status as MediaStatus,
  };
}
