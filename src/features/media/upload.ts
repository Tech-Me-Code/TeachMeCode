import { randomUUID } from "node:crypto";
import sharp from "sharp";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schema";
import { media } from "@/db/schema";
import { CONTENT_LIMITS } from "@/domain/content/limits";
import { getStorage, isDurableStorageConfigured } from "@/lib/storage";

export const MAX_MEDIA_BYTES = 4 * 1024 * 1024;

const FORMAT_CONFIG = {
  jpeg: { contentType: "image/jpeg", extension: "jpg" },
  png: { contentType: "image/png", extension: "png" },
  webp: { contentType: "image/webp", extension: "webp" },
} as const;

type AllowedFormat = keyof typeof FORMAT_CONFIG;

export type MediaUploadDatabase = NodePgDatabase<typeof schema>;

export type MediaUploadResult =
  | {
      ok: true;
      id: string;
      contentType: string;
      width: number;
      height: number;
    }
  | {
      ok: false;
      error: "invalid_file" | "too_large" | "invalid_alt" | "unsupported_type" | "failed";
      message: string;
    };

function isAllowedFormat(format: string | undefined): format is AllowedFormat {
  return format === "jpeg" || format === "png" || format === "webp";
}

/**
 * Ré-encode l'image avec sharp pour supprimer les métadonnées, limiter les
 * dimensions et garantir que le contenu correspond au type annoncé.
 */
export async function reencodeImage(input: Uint8Array): Promise<{
  data: Uint8Array;
  contentType: string;
  extension: string;
  width: number;
  height: number;
} | null> {
  let pipeline: ReturnType<typeof sharp>;

  try {
    pipeline = sharp(input, { failOn: "error", limitInputPixels: 25_000_000 });
    const metadata = await pipeline.metadata();

    if (!isAllowedFormat(metadata.format) || (metadata.pages ?? 1) > 1) {
      return null;
    }

    const format: AllowedFormat = metadata.format;
    const config = FORMAT_CONFIG[format];
    const output = await pipeline
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .toFormat(format, format === "jpeg" ? { quality: 82, mozjpeg: true } : { quality: 82 })
      .toBuffer({ resolveWithObject: true });

    return {
      data: new Uint8Array(output.data),
      contentType: config.contentType,
      extension: config.extension,
      width: output.info.width,
      height: output.info.height,
    };
  } catch {
    return null;
  }
}

export async function uploadMedia(
  database: MediaUploadDatabase,
  options: {
    userId: string;
    file: File;
    alt: string;
  },
): Promise<MediaUploadResult> {
  const alt = options.alt.trim();

  if (alt.length === 0 || alt.length > CONTENT_LIMITS.imageAltMaxLength) {
    return {
      ok: false,
      error: "invalid_alt",
      message: `Le texte alternatif doit contenir entre 1 et ${CONTENT_LIMITS.imageAltMaxLength} caractères.`,
    };
  }

  if (options.file.size === 0) {
    return { ok: false, error: "invalid_file", message: "Le fichier est vide." };
  }

  if (options.file.size > MAX_MEDIA_BYTES) {
    return { ok: false, error: "too_large", message: "L’image dépasse 4 Mo." };
  }

  if (process.env.NODE_ENV === "production" && !isDurableStorageConfigured()) {
    return {
      ok: false,
      error: "failed",
      message: "Le stockage des images n’est pas configuré.",
    };
  }

  const input = new Uint8Array(await options.file.arrayBuffer());
  const processed = await reencodeImage(input);

  if (!processed) {
    return {
      ok: false,
      error: "unsupported_type",
      message: "Formats acceptés : JPEG, PNG ou WebP statique.",
    };
  }

  const id = randomUUID();
  const storageKey = `media/${id}.${processed.extension}`;
  const storage = getStorage();

  try {
    await storage.put(storageKey, processed.data, processed.contentType);

    await database.insert(media).values({
      id,
      ownerId: options.userId,
      storageKey,
      contentType: processed.contentType,
      byteSize: processed.data.byteLength,
      width: processed.width,
      height: processed.height,
      alt,
      status: "pending",
    });
  } catch {
    await storage.delete(storageKey).catch(() => undefined);
    return {
      ok: false,
      error: "failed",
      message: "L’image n’a pas pu être enregistrée. Réessaie.",
    };
  }

  return {
    ok: true,
    id,
    contentType: processed.contentType,
    width: processed.width,
    height: processed.height,
  };
}
