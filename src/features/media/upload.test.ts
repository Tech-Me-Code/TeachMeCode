import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { reencodeImage } from "./upload";

async function sample(format: "png" | "jpeg" | "webp") {
  return new Uint8Array(
    await sharp({
      create: {
        width: 40,
        height: 20,
        channels: 4,
        background: { r: 12, g: 120, b: 200, alpha: 1 },
      },
    })
      .toFormat(format)
      .toBuffer(),
  );
}

describe("media image processing", () => {
  it.each(["png", "jpeg", "webp"] as const)("accepts a static %s image", async (format) => {
    const result = await reencodeImage(await sample(format));

    expect(result).not.toBeNull();
    expect(result?.contentType).toBe(`image/${format}`);
    expect(result?.width).toBe(40);
    expect(result?.height).toBe(20);
  });

  it("rejects a non-image payload", async () => {
    expect(await reencodeImage(new TextEncoder().encode("pas une image"))).toBeNull();
  });

  it("rejects unsupported image formats", async () => {
    const gif = await sharp({
      create: {
        width: 10,
        height: 10,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 1 },
      },
    })
      .gif()
      .toBuffer();

    expect(await reencodeImage(new Uint8Array(gif))).toBeNull();
  });

  it("limits large images while preserving the ratio", async () => {
    const large = await sharp({
      create: {
        width: 4000,
        height: 1000,
        channels: 3,
        background: { r: 200, g: 10, b: 10 },
      },
    })
      .png()
      .toBuffer();

    const result = await reencodeImage(new Uint8Array(large));

    expect(result?.width).toBe(2000);
    expect(result?.height).toBe(500);
  });
});
