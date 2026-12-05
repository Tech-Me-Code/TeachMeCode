import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LocalStorage, localMediaRoot, resolveLocalMediaPath } from "./storage";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("localMediaRoot", () => {
  it("falls back to the default directory for empty settings", () => {
    const expected = path.resolve(process.cwd(), ".data", "media");

    expect(localMediaRoot(undefined)).toBe(expected);
    expect(localMediaRoot("")).toBe(expected);
    expect(localMediaRoot("   ")).toBe(expected);
  });

  it("keeps a configured directory", () => {
    expect(localMediaRoot("custom/media")).toBe("custom/media");
  });
});

describe("resolveLocalMediaPath", () => {
  it("resolves nested keys inside the root", () => {
    const root = path.join("tmp", "media");
    expect(resolveLocalMediaPath(root, "images/a.webp")).toBe(
      path.join(path.resolve(root), "images", "a.webp"),
    );
  });

  it("rejects traversal and absolute keys", () => {
    expect(() => resolveLocalMediaPath("tmp/media", "../secret.txt")).toThrow();
    expect(() => resolveLocalMediaPath("tmp/media", "images/../../secret.txt")).toThrow();
    expect(() => resolveLocalMediaPath("tmp/media", path.resolve("secret.txt"))).toThrow();
  });
});

describe("LocalStorage", () => {
  it("reads a stored object and returns null when missing", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "tmc-media-"));
    temporaryDirectories.push(directory);
    await writeFile(path.join(directory, "image.webp"), new Uint8Array([1, 2, 3]));

    const storage = new LocalStorage(directory);

    expect(Array.from((await storage.get("image.webp")) ?? [])).toEqual([1, 2, 3]);
    expect(await storage.get("missing.webp")).toBeNull();
  });
});
