import { readFile } from "node:fs/promises";
import path from "node:path";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";

export type StorageAdapter = {
  get(key: string): Promise<Uint8Array | null>;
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
}

export class R2Storage implements StorageAdapter {
  private readonly client: S3Client;

  constructor(
    private readonly bucket: string,
    accountId: string,
    accessKeyId: string,
    secretAccessKey: string,
  ) {
    this.client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  async get(key: string): Promise<Uint8Array | null> {
    try {
      const result = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      if (!result.Body) {
        return null;
      }

      return await result.Body.transformToByteArray();
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata
        ?.httpStatusCode;
      const name = (error as { name?: string }).name;

      if (status === 404 || name === "NoSuchKey" || name === "NotFound") {
        return null;
      }

      throw error;
    }
  }
}

let storage: StorageAdapter | undefined;

/**
 * Choisit R2 si les quatre variables sont présentes, sinon un stockage local.
 * Le stockage local sert au développement et aux tests ; il n'est pas destiné
 * à la production.
 */
export function getStorage(): StorageAdapter {
  if (storage) {
    return storage;
  }

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;

  if (accountId && accessKeyId && secretAccessKey && bucket) {
    storage = new R2Storage(bucket, accountId, accessKeyId, secretAccessKey);
    return storage;
  }

  const localRoot = localMediaRoot(process.env.MEDIA_LOCAL_DIR);
  storage = new LocalStorage(localRoot);
  return storage;
}
