import { describe, expect, it } from "vitest";
import { blockSchema } from "@/domain/content/blocks";
import { isEditorBlock, sanitizeEditorBlocks, type RawEditorBlock } from "./lesson-blocks";

function block(overrides: Partial<RawEditorBlock> & Pick<RawEditorBlock, "id" | "type">) {
  return {
    props: {},
    content: [],
    children: [],
    ...overrides,
  } satisfies RawEditorBlock;
}

describe("studio lesson blocks", () => {
  it("keeps only editable block types", () => {
    const sanitized = sanitizeEditorBlocks([
      block({ id: "p1", type: "paragraph", content: [{ type: "text", text: "Bonjour" }] }),
      block({ id: "x1", type: "exerciseRef", props: { required: true, showHints: true } }),
      block({ id: "i1", type: "image", props: { mediaId: "x", alt: "x" } }),
      block({ id: "q1", type: "quote", content: [{ type: "text", text: "Citation" }] }),
    ]);

    expect(sanitized.map((item) => item.type)).toEqual(["paragraph", "image", "quote"]);
    expect(isEditorBlock(sanitized[0]!)).toBe(true);
  });

  it("forces Java on code blocks and drops runnable metadata", () => {
    const [code] = sanitizeEditorBlocks([
      block({
        id: "c1",
        type: "codeBlock",
        props: { language: "python", runnable: true, snippetId: "hello" },
        content: [{ type: "text", text: "int x = 1;" }],
      }),
    ]);

    expect(code).toMatchObject({
      type: "codeBlock",
      props: { language: "java" },
    });
    expect(code?.props).not.toHaveProperty("runnable");
    expect(code?.props).not.toHaveProperty("snippetId");
    expect(blockSchema.safeParse(code).success).toBe(true);
  });

  it("falls back to the info variant for unknown callouts", () => {
    const [callout] = sanitizeEditorBlocks([
      block({ id: "a1", type: "callout", props: { variant: "inconnu" } }),
    ]);

    expect(callout).toMatchObject({ type: "callout", props: { variant: "info" } });
    expect(blockSchema.safeParse(callout).success).toBe(true);
  });

  it("keeps uploaded images and drops empty placeholders", () => {
    const sanitized = sanitizeEditorBlocks([
      block({
        id: "img-1",
        type: "image",
        props: {
          mediaId: "11111111-1111-4111-8111-111111111111",
          alt: "Schéma",
          caption: "Légende",
        },
      }),
      block({ id: "img-2", type: "image", props: { mediaId: "", alt: "Vide" } }),
    ]);

    expect(sanitized).toHaveLength(1);
    expect(sanitized[0]).toMatchObject({
      type: "image",
      props: { alt: "Schéma", caption: "Légende" },
    });
  });

  it("sanitizes nested children recursively", () => {
    const [list] = sanitizeEditorBlocks([
      block({
        id: "l1",
        type: "bulletListItem",
        content: [{ type: "text", text: "Parent" }],
        children: [
          block({
            id: "l2",
            type: "bulletListItem",
            content: [{ type: "text", text: "Enfant" }],
          }),
          block({ id: "x2", type: "exerciseRef", props: { required: true, showHints: false } }),
        ],
      }),
    ]);

    expect(list).toMatchObject({ type: "bulletListItem" });
    expect(list && "children" in list ? list.children?.map((child) => child.id) : []).toEqual([
      "l2",
    ]);
  });
});
