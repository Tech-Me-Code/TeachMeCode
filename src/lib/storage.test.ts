import { mkdtemp, rm } from "node:fs/promises";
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
  it("reads, writes and deletes an object", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "tmc-media-"));
    temporaryDirectories.push(directory);

    const storage = new LocalStorage(directory);

    await storage.put("images/image.webp", new Uint8Array([1, 2, 3]));
    expect(Array.from((await storage.get("images/image.webp")) ?? [])).toEqual([1, 2, 3]);

    await storage.delete("images/image.webp");
    expect(await storage.get("images/image.webp")).toBeNull();
  });
});
