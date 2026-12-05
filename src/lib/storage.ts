import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";

export type StorageAdapter = {
  get(key: string): Promise<Uint8Array | null>;
  put(key: string, data: Uint8Array, contentType: string): Promise<void>;
  delete(key: string): Promise<void>;
};

/**
 * Résout la racine du stockage local. Une variable vide ou composée d'espaces
 * retombe sur le répertoire par défaut pour éviter de lire la racine du dépôt.
 */
export function localMediaRoot(configured: string | undefined): string {
  const trimmed = configured?.trim();

  return trimmed ? trimmed : path.resolve(process.cwd(), ".data", "media");
}

/**
 * Résout une clé de média locale en empêchant toute sortie du répertoire racine.
 */
export function resolveLocalMediaPath(root: string, key: string): string {
  if (!key || path.isAbsolute(key)) {
    throw new Error("Clé de média invalide.");
  }

  const normalizedRoot = path.resolve(root);
  const candidate = path.resolve(normalizedRoot, key);

  if (candidate !== normalizedRoot && !candidate.startsWith(`${normalizedRoot}${path.sep}`)) {
    throw new Error("Clé de média hors du répertoire autorisé.");
  }

  return candidate;
}

export class LocalStorage implements StorageAdapter {
  constructor(private readonly root: string) {}

  async get(key: string): Promise<Uint8Array | null> {
    const file = resolveLocalMediaPath(this.root, key);

    try {
      return await readFile(file);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return null;
      }

      throw error;
    }
  }

  async put(key: string, data: Uint8Array): Promise<void> {
    const file = resolveLocalMediaPath(this.root, key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
  }

  async delete(key: string): Promise<void> {
    const file = resolveLocalMediaPath(this.root, key);

    try {
      await unlink(file);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }
}

export class VercelBlobStorage implements StorageAdapter {
  async get(key: string): Promise<Uint8Array | null> {
    const result = await get(key, { access: "private", useCache: false });

    if (!result || result.statusCode !== 200 || !result.stream) {
      return null;
    }

    const buffer = await new Response(result.stream).arrayBuffer();
    return new Uint8Array(buffer);
  }

  async put(key: string, data: Uint8Array, contentType: string): Promise<void> {
    await put(key, Buffer.from(data), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType,
    });
  }

  async delete(key: string): Promise<void> {
    await del(key);
  }
}

/**
 * Indique si un stockage durable est configuré. En production, l'absence de
 * Blob doit désactiver les uploads plutôt que d'écrire sur un disque éphémère.
 */
export function isDurableStorageConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

let storage: StorageAdapter | undefined;

/**
 * Choisit Vercel Blob si le token est présent, sinon un stockage local pour
 * le développement et les tests.
 */
export function getStorage(): StorageAdapter {
  if (storage) {
    return storage;
  }

  if (isDurableStorageConfigured()) {
    storage = new VercelBlobStorage();
    return storage;
  }

  storage = new LocalStorage(localMediaRoot(process.env.MEDIA_LOCAL_DIR));
  return storage;
}
